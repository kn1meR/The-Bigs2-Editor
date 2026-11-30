// Bigs 2 Editor — a small local host for the editor UI.
//
// Drop Bigs2Editor.exe anywhere inside the game folder (for example
// PS3_GAME/USRDIR) and run it. It finds the "data" folder, serves the editor
// on 127.0.0.1 and opens it in a chromeless Edge/Chrome app window. All reads
// and writes go through a small token-protected API that only touches files
// inside the data folder. The first time a file is changed, its original is
// copied to Bigs2Editor_Backups next to the data folder.
package main

import (
	"crypto/rand"
	"crypto/sha1"
	"embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"log"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

const appVersion = "2.2.2"

//go:embed web
var webFS embed.FS

type server struct {
	mu        sync.RWMutex
	dataDir   string // absolute path of the game's data folder ("" if not found yet)
	exeDir    string
	token     string
	lastPing  atomic.Int64
	pinged    atomic.Bool
	byeAt     atomic.Int64
	writeLock sync.Mutex
}

type fileInfo struct {
	P string `json:"p"` // slash path relative to data dir
	S int64  `json:"s"`
	M int64  `json:"m"`
}

type config struct {
	DataDir string `json:"dataDir"`
}

func main() {
	var (
		flagData    = flag.String("data", "", "path to the game's data folder")
		flagPort    = flag.Int("port", 0, "port to listen on (0 = random)")
		flagNoOpen  = flag.Bool("nobrowser", false, "do not open a window, just print the address")
		flagNoTimer = flag.Bool("stay", false, "keep running after the window closes")
	)
	flag.Parse()

	exe, _ := os.Executable()
	exeDir := filepath.Dir(exe)
	if p, err := filepath.EvalSymlinks(exeDir); err == nil {
		exeDir = p
	}
	setupLog(exeDir)

	s := &server{exeDir: exeDir, token: randomToken()}
	// Where are the game files?
	switch {
	case *flagData != "" && isDataDir(*flagData):
		s.dataDir, _ = filepath.Abs(*flagData)
	default:
		if d := findDataDir(exeDir); d != "" {
			s.dataDir = d
		} else if c := loadConfig(exeDir); c.DataDir != "" && isDataDir(c.DataDir) {
			s.dataDir = c.DataDir
		} else if wd, err := os.Getwd(); err == nil {
			s.dataDir = findDataDir(wd)
		}
	}
	log.Printf("Bigs 2 Editor %s, exe dir %q, data dir %q", appVersion, exeDir, s.dataDir)

	ln, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", *flagPort))
	if err != nil {
		fatal("Could not start the editor: " + err.Error())
	}
	url := fmt.Sprintf("http://%s/?t=%s", ln.Addr().String(), s.token)

	mux := http.NewServeMux()
	mux.HandleFunc("/api/", s.api)
	mux.HandleFunc("/", s.static)
	srv := &http.Server{Handler: guardHost(mux), ReadHeaderTimeout: 10 * time.Second}
	go func() {
		if err := srv.Serve(ln); err != nil && !errors.Is(err, http.ErrServerClosed) {
			fatal("Editor server stopped: " + err.Error())
		}
	}()

	fmt.Println("Bigs 2 Editor is running at", url)
	log.Println("listening at", url)
	if !*flagNoOpen {
		windowClosed := openWindow(url, exeDir)
		if windowClosed != nil && !*flagNoTimer {
			go func() { <-windowClosed; log.Println("window closed"); os.Exit(0) }()
		}
	}
	if !*flagNoTimer && !*flagNoOpen {
		go s.watchdog()
	}
	select {}
}

// watchdog exits when the page has gone away: either it said goodbye
// (pagehide beacon) and did not come back, or it stopped pinging for a while.
func (s *server) watchdog() {
	start := time.Now()
	for range time.Tick(time.Second) {
		now := time.Now().UnixMilli()
		if bye := s.byeAt.Load(); bye > 0 && now-bye > 6000 && s.lastPing.Load() < bye {
			log.Println("page closed, exiting")
			os.Exit(0)
		}
		if s.pinged.Load() && now-s.lastPing.Load() > 150_000 {
			log.Println("no heartbeat, exiting")
			os.Exit(0)
		}
		if !s.pinged.Load() && time.Since(start) > 10*time.Minute {
			log.Println("page never connected, exiting")
			os.Exit(0)
		}
	}
}

// ---------- locating the game ----------

func isDataDir(d string) bool {
	st, err := os.Stat(filepath.Join(d, "database", "players.bcd"))
	return err == nil && !st.IsDir()
}

// findDataDir looks around the exe: itself, likely children, its parents,
// and finally a shallow search below it.
func findDataDir(start string) string {
	rel := []string{"", "data", "USRDIR/data", "PS3_GAME/USRDIR/data", "game/data"}
	dir := start
	for up := 0; up < 6; up++ {
		for _, r := range rel {
			c := filepath.Join(dir, filepath.FromSlash(r))
			if isDataDir(c) {
				return c
			}
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			break
		}
		dir = parent
	}
	found := ""
	_ = filepath.WalkDir(start, func(p string, d fs.DirEntry, err error) error {
		if err != nil || found != "" {
			return filepath.SkipDir
		}
		if d.IsDir() {
			if r, _ := filepath.Rel(start, p); strings.Count(r, string(filepath.Separator)) >= 5 {
				return filepath.SkipDir
			}
			if isDataDir(p) {
				found = p
				return filepath.SkipAll
			}
		}
		return nil
	})
	return found
}

func configPath(exeDir string) string { return filepath.Join(exeDir, "Bigs2Editor.json") }

func loadConfig(exeDir string) config {
	var c config
	if b, err := os.ReadFile(configPath(exeDir)); err == nil {
		_ = json.Unmarshal(b, &c)
	}
	return c
}

func saveConfig(exeDir string, c config) {
	b, _ := json.MarshalIndent(c, "", "  ")
	_ = os.WriteFile(configPath(exeDir), b, 0o644)
}

func (s *server) data() string { s.mu.RLock(); defer s.mu.RUnlock(); return s.dataDir }

func (s *server) backupRoot() string {
	d := s.data()
	if d == "" {
		return ""
	}
	return filepath.Join(filepath.Dir(d), "Bigs2Editor_Backups", "original")
}

// resolve turns a slash path from the UI into an absolute path that is
// guaranteed to stay inside root.
func resolve(root, p string) (string, error) {
	if root == "" {
		return "", errors.New("game folder not set")
	}
	clean := path.Clean("/" + strings.ReplaceAll(p, "\\", "/"))
	if clean == "/" || strings.Contains(clean, "\x00") {
		return "", errors.New("bad path")
	}
	full := filepath.Join(root, filepath.FromSlash(strings.TrimPrefix(clean, "/")))
	r, err := filepath.Rel(root, full)
	if err != nil || r == ".." || strings.HasPrefix(r, ".."+string(filepath.Separator)) {
		return "", errors.New("path outside the game folder")
	}
	return full, nil
}

// ---------- HTTP ----------

// guardHost blocks DNS-rebinding style requests: only loopback host names.
func guardHost(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		host := r.Host
		if i := strings.LastIndex(host, ":"); i > 0 {
			host = host[:i]
		}
		if host != "127.0.0.1" && host != "localhost" {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		h.ServeHTTP(w, r)
	})
}

func (s *server) static(w http.ResponseWriter, r *http.Request) {
	p := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	if p == "" {
		p = "index.html"
	}
	b, err := webFS.ReadFile("web/" + p)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if t := mime.TypeByExtension(path.Ext(p)); t != "" {
		w.Header().Set("Content-Type", t)
	}
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Write(b)
}

func jsonOut(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(v)
}

func httpErr(w http.ResponseWriter, code int, msg string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

func (s *server) api(w http.ResponseWriter, r *http.Request) {
	name := strings.TrimPrefix(r.URL.Path, "/api/")
	// The goodbye beacon cannot send headers, so it carries the token in the query.
	if name == "bye" {
		if r.URL.Query().Get("t") == s.token {
			s.byeAt.Store(time.Now().UnixMilli())
		}
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Header.Get("X-Token") != s.token {
		httpErr(w, http.StatusForbidden, "bad token")
		return
	}
	s.pinged.Store(true)
	s.lastPing.Store(time.Now().UnixMilli())
	switch name {
	case "ping":
		w.WriteHeader(http.StatusNoContent)
	case "info":
		s.handleInfo(w)
	case "setdata":
		var req struct{ Dir string }
		if err := json.NewDecoder(io.LimitReader(r.Body, 1<<16)).Decode(&req); err != nil {
			httpErr(w, 400, "bad request")
			return
		}
		d := strings.Trim(strings.TrimSpace(req.Dir), `"`)
		if found := findDataDir(d); found != "" {
			d = found
		}
		if !isDataDir(d) {
			httpErr(w, 400, "No database\\players.bcd found in or around that folder.")
			return
		}
		abs, _ := filepath.Abs(d)
		s.mu.Lock()
		s.dataDir = abs
		s.mu.Unlock()
		saveConfig(s.exeDir, config{DataDir: abs})
		s.handleInfo(w)
	case "recovery": // unsaved edits kept between runs (2.1): GET / PUT / DELETE one file per game folder
		s.handleRecovery(w, r)
	case "file":
		s.handleFile(w, r)
	case "backups":
		s.handleBackups(w)
	case "restore":
		s.handleRestore(w, r)
	case "original": // the backed-up original of a game file (404 if it was never changed)
		bak, err := resolve(s.backupRoot(), r.URL.Query().Get("p"))
		if err != nil {
			httpErr(w, 400, err.Error())
			return
		}
		b, err := os.ReadFile(bak)
		if err != nil {
			if b, err = os.ReadFile(bak + ".head"); err != nil { // patched in place: its original header/index
				httpErr(w, 404, "no backup")
				return
			}
		}
		w.Header().Set("Content-Type", "application/octet-stream")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(b)
	case "reveal":
		full, err := resolve(s.data(), r.URL.Query().Get("p"))
		if err != nil {
			httpErr(w, 400, err.Error())
			return
		}
		reveal(full)
		w.WriteHeader(http.StatusNoContent)
	default:
		http.NotFound(w, r)
	}
}

func (s *server) handleInfo(w http.ResponseWriter) {
	d := s.data()
	out := map[string]any{"version": appVersion, "exeDir": s.exeDir, "dataDir": d, "ok": d != "", "os": runtime.GOOS}
	if d != "" {
		out["backupDir"] = filepath.Dir(s.backupRoot())
		files := make([]fileInfo, 0, 3000)
		_ = filepath.WalkDir(d, func(p string, e fs.DirEntry, err error) error {
			if err != nil {
				return nil
			}
			if e.IsDir() {
				return nil
			}
			info, err := e.Info()
			if err != nil {
				return nil
			}
			rel, _ := filepath.Rel(d, p)
			files = append(files, fileInfo{P: filepath.ToSlash(rel), S: info.Size(), M: info.ModTime().UnixMilli()})
			return nil
		})
		sort.Slice(files, func(i, j int) bool { return files[i].P < files[j].P })
		out["files"] = files
	}
	jsonOut(w, out)
}

func (s *server) handleFile(w http.ResponseWriter, r *http.Request) {
	full, err := resolve(s.data(), r.URL.Query().Get("p"))
	if err != nil {
		httpErr(w, 400, err.Error())
		return
	}
	switch r.Method {
	case http.MethodGet:
		f, err := os.Open(full)
		if err != nil {
			httpErr(w, 404, "cannot open file: "+err.Error())
			return
		}
		defer f.Close()
		w.Header().Set("Content-Type", "application/octet-stream")
		w.Header().Set("Cache-Control", "no-store")
		// ?max=N returns only the first N bytes (used to read the index of very large containers)
		var max, off int64 = -1, 0
		if m := r.URL.Query().Get("max"); m != "" {
			fmt.Sscan(m, &max)
		}
		if o := r.URL.Query().Get("off"); o != "" {
			fmt.Sscan(o, &off)
		}
		if st, err := f.Stat(); err == nil {
			if off < 0 || off > st.Size() {
				httpErr(w, 400, "offset outside the file")
				return
			}
			if off > 0 {
				if _, err := f.Seek(off, io.SeekStart); err != nil {
					httpErr(w, 500, err.Error())
					return
				}
			}
			n := st.Size() - off
			if max >= 0 && max < n {
				n = max
			}
			w.Header().Set("Content-Length", fmt.Sprint(n))
			io.CopyN(w, f, n)
			return
		}
		io.Copy(w, f)
	case http.MethodPut:
		body, err := io.ReadAll(io.LimitReader(r.Body, 512<<20))
		if err != nil {
			httpErr(w, 400, "upload failed: "+err.Error())
			return
		}
		s.writeLock.Lock()
		defer s.writeLock.Unlock()
		backedUp, err := s.backupOnce(r.URL.Query().Get("p"), full)
		if err != nil {
			httpErr(w, 500, "could not back up the original: "+err.Error())
			return
		}
		if err := atomicWrite(full, body); err != nil {
			msg := "could not save " + filepath.Base(full) + ": " + err.Error()
			if errors.Is(err, os.ErrPermission) {
				msg += " (access denied: the file may be in use by the game or read-only)"
			}
			httpErr(w, 500, msg)
			return
		}
		log.Printf("saved %s (%d bytes)", full, len(body))
		jsonOut(w, map[string]any{"ok": true, "backedUp": backedUp, "size": len(body)})
	case http.MethodPatch:
		// in-place patch of a large file: only its header/index region, or new bytes at/after its original end
		var off int64 = -1
		fmt.Sscan(r.URL.Query().Get("off"), &off)
		body, err := io.ReadAll(io.LimitReader(r.Body, 64<<20))
		if err != nil || off < 0 {
			httpErr(w, 400, "bad patch request")
			return
		}
		s.writeLock.Lock()
		defer s.writeLock.Unlock()
		rel := r.URL.Query().Get("p")
		backedUp, headLen, origSize, err := s.backupHead(rel, full)
		if err != nil {
			httpErr(w, 500, "could not back up the original: "+err.Error())
			return
		}
		end := off + int64(len(body))
		if headLen >= 0 && !(end <= headLen || off >= origSize) {
			httpErr(w, 400, "patches may only touch the file's index or add data at its end")
			return
		}
		f, err := os.OpenFile(full, os.O_RDWR, 0)
		if err != nil {
			httpErr(w, 500, "could not open "+filepath.Base(full)+": "+err.Error())
			return
		}
		if _, err := f.WriteAt(body, off); err != nil {
			f.Close()
			httpErr(w, 500, "could not write "+filepath.Base(full)+": "+err.Error())
			return
		}
		if err := f.Close(); err != nil {
			httpErr(w, 500, err.Error())
			return
		}
		log.Printf("patched %s at %d (%d bytes)", full, off, len(body))
		jsonOut(w, map[string]any{"ok": true, "backedUp": backedUp})
	default:
		httpErr(w, 405, "method not allowed")
	}
}

// backupHead keeps the first 4 MB and the size of a big file before its first
// in-place patch (a full copy of a 1 GB audio bank is not needed to undo an index
// edit). Returns headLen -1 when a full backup exists instead.
func (s *server) backupHead(rel, full string) (bool, int64, int64, error) {
	broot := s.backupRoot()
	dst, err := resolve(broot, rel)
	if err != nil {
		return false, 0, 0, err
	}
	if _, err := os.Stat(dst); err == nil {
		return false, -1, 0, nil
	}
	readMeta := func() (int64, int64, error) {
		hi, err := os.Stat(dst + ".head")
		if err != nil {
			return 0, 0, err
		}
		b, err := os.ReadFile(dst + ".size")
		if err != nil {
			return 0, 0, err
		}
		var n int64
		fmt.Sscan(strings.TrimSpace(string(b)), &n)
		return hi.Size(), n, nil
	}
	if h, n, err := readMeta(); err == nil {
		return false, h, n, nil
	}
	st, err := os.Stat(full)
	if err != nil {
		return false, 0, 0, err
	}
	n := st.Size()
	h := n
	if h > 4<<20 {
		h = 4 << 20
	}
	src, err := os.Open(full)
	if err != nil {
		return false, 0, 0, err
	}
	head := make([]byte, h)
	_, err = io.ReadFull(src, head)
	src.Close()
	if err != nil {
		return false, 0, 0, err
	}
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return false, 0, 0, err
	}
	if err := os.WriteFile(dst+".size", []byte(fmt.Sprint(n)), 0o644); err != nil {
		return false, 0, 0, err
	}
	if err := os.WriteFile(dst+".head", head, 0o644); err != nil {
		return false, 0, 0, err
	}
	return true, h, n, nil
}

// backupOnce copies the current file into the backup tree unless an
// original is already there. New files (that did not exist) get a marker so
// "restore" knows to delete them.
func (s *server) backupOnce(rel, full string) (bool, error) {
	broot := s.backupRoot()
	dst, err := resolve(broot, rel)
	if err != nil {
		return false, err
	}
	if _, err := os.Stat(dst); err == nil {
		return false, nil
	}
	if _, err := os.Stat(dst + ".new"); err == nil {
		return false, nil
	}
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return false, err
	}
	src, err := os.Open(full)
	if errors.Is(err, os.ErrNotExist) {
		return true, os.WriteFile(dst+".new", []byte("created by Bigs 2 Editor\n"), 0o644)
	}
	if err != nil {
		return false, err
	}
	defer src.Close()
	out, err := os.Create(dst)
	if err != nil {
		return false, err
	}
	if _, err := io.Copy(out, src); err != nil {
		out.Close()
		return false, err
	}
	return true, out.Close()
}

func atomicWrite(full string, data []byte) error {
	if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
		return err
	}
	tmp := full + ".b2e-tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	if err := os.Rename(tmp, full); err != nil {
		os.Remove(tmp)
		return err
	}
	return nil
}

func (s *server) handleBackups(w http.ResponseWriter) {
	broot := s.backupRoot()
	list := []map[string]any{}
	if broot != "" {
		_ = filepath.WalkDir(broot, func(p string, e fs.DirEntry, err error) error {
			if err != nil || e.IsDir() {
				return nil
			}
			info, _ := e.Info()
			rel, _ := filepath.Rel(broot, p)
			rel = filepath.ToSlash(rel)
			if strings.HasSuffix(rel, ".size") {
				return nil
			}
			created := strings.HasSuffix(rel, ".new")
			rel = strings.TrimSuffix(strings.TrimSuffix(rel, ".new"), ".head")
			list = append(list, map[string]any{"p": rel, "s": info.Size(), "m": info.ModTime().UnixMilli(), "created": created})
			return nil
		})
	}
	jsonOut(w, map[string]any{"dir": filepath.Dir(broot), "files": list})
}

func (s *server) handleRestore(w http.ResponseWriter, r *http.Request) {
	var req struct {
		P   string
		All bool
	}
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<16)).Decode(&req); err != nil {
		httpErr(w, 400, "bad request")
		return
	}
	broot := s.backupRoot()
	var targets []string
	if req.All {
		_ = filepath.WalkDir(broot, func(p string, e fs.DirEntry, err error) error {
			if err == nil && !e.IsDir() {
				rel, _ := filepath.Rel(broot, p)
				rel = filepath.ToSlash(rel)
				if strings.HasSuffix(rel, ".size") {
					return nil
				}
				targets = append(targets, strings.TrimSuffix(strings.TrimSuffix(rel, ".new"), ".head"))
			}
			return nil
		})
	} else {
		targets = []string{req.P}
	}
	s.writeLock.Lock()
	defer s.writeLock.Unlock()
	restored := []string{}
	for _, rel := range targets {
		full, err := resolve(s.data(), rel)
		if err != nil {
			continue
		}
		bak, err := resolve(broot, rel)
		if err != nil {
			continue
		}
		if head, err := os.ReadFile(bak + ".head"); err == nil { // patched in place: put the header back, cut what was added
			sb, _ := os.ReadFile(bak + ".size")
			var n int64
			fmt.Sscan(strings.TrimSpace(string(sb)), &n)
			f, err := os.OpenFile(full, os.O_RDWR, 0)
			if err == nil {
				_, err = f.WriteAt(head, 0)
				if err == nil && n > 0 {
					err = f.Truncate(n)
				}
				if cerr := f.Close(); err == nil {
					err = cerr
				}
			}
			if err != nil {
				httpErr(w, 500, "restore failed for "+rel+": "+err.Error())
				return
			}
			os.Remove(bak + ".head")
			os.Remove(bak + ".size")
			restored = append(restored, rel)
			continue
		}
		if _, err := os.Stat(bak + ".new"); err == nil { // the editor created it: remove
			os.Remove(full)
			os.Remove(bak + ".new")
			restored = append(restored, rel)
			continue
		}
		b, err := os.ReadFile(bak)
		if err != nil {
			continue
		}
		if err := atomicWrite(full, b); err != nil {
			httpErr(w, 500, "restore failed for "+rel+": "+err.Error())
			return
		}
		os.Remove(bak)
		restored = append(restored, rel)
	}
	jsonOut(w, map[string]any{"restored": restored})
}

// ---------- window ----------

// openWindow opens the UI. On Windows it prefers Edge (then Chrome) in app
// mode with its own profile, so closing the window ends that process; the
// returned channel fires when it does. Otherwise it falls back to the
// default browser and the heartbeat watchdog handles exit.
func openWindow(url, exeDir string) <-chan struct{} {
	if runtime.GOOS != "windows" {
		if runtime.GOOS == "darwin" {
			exec.Command("open", url).Start()
		} else {
			exec.Command("xdg-open", url).Start()
		}
		return nil
	}
	profile := filepath.Join(os.Getenv("LOCALAPPDATA"), "Bigs2Editor", "window")
	_ = os.MkdirAll(profile, 0o755)
	for _, b := range browserCandidates() {
		if _, err := os.Stat(b); err != nil {
			continue
		}
		cmd := exec.Command(b, "--app="+url, "--user-data-dir="+profile, "--window-size=1440,920",
			"--no-first-run", "--no-default-browser-check", "--disable-features=Translate", "--disable-extensions")
		hideConsole(cmd)
		if err := cmd.Start(); err != nil {
			log.Printf("could not start %s: %v", b, err)
			continue
		}
		log.Printf("opened window with %s", b)
		done := make(chan struct{})
		started := time.Now()
		go func() {
			cmd.Wait()
			if time.Since(started) > 8*time.Second { // a real window lifetime, not a hand-off
				close(done)
			}
		}()
		return done
	}
	log.Println("no Edge/Chrome found, using default browser")
	cmd := exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	hideConsole(cmd)
	if err := cmd.Start(); err != nil {
		message("Bigs 2 Editor", "Open this address in your browser:\n\n"+url)
	}
	return nil
}

func browserCandidates() []string {
	var out []string
	for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		if base := os.Getenv(env); base != "" {
			out = append(out, filepath.Join(base, "Microsoft", "Edge", "Application", "msedge.exe"))
		}
	}
	for _, env := range []string{"ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"} {
		if base := os.Getenv(env); base != "" {
			out = append(out, filepath.Join(base, "Google", "Chrome", "Application", "chrome.exe"))
		}
	}
	return out
}

func reveal(full string) {
	switch runtime.GOOS {
	case "windows":
		cmd := exec.Command("explorer", "/select,", full)
		cmd.Start()
	case "darwin":
		exec.Command("open", "-R", full).Start()
	default:
		exec.Command("xdg-open", filepath.Dir(full)).Start()
	}
}

// ---------- misc ----------

func randomToken() string {
	b := make([]byte, 18)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return hex.EncodeToString(b)
}

func setupLog(dir string) {
	f, err := os.OpenFile(filepath.Join(dir, "Bigs2Editor.log"), os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o644)
	if err != nil {
		f, err = os.OpenFile(filepath.Join(os.TempDir(), "Bigs2Editor.log"), os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o644)
	}
	if err == nil {
		log.SetOutput(f)
	}
}

func fatal(msg string) {
	log.Println("FATAL:", msg)
	message("Bigs 2 Editor", msg)
	os.Exit(1)
}

// recoveryPath: one file per game folder, kept in the user's settings folder (not in the game folder)
func (s *server) recoveryPath() string {
	d := s.data()
	if d == "" {
		return ""
	}
	base, err := os.UserConfigDir()
	if err != nil || base == "" {
		base = s.exeDir
	}
	sum := sha1.Sum([]byte(strings.ToLower(d)))
	return filepath.Join(base, "Bigs2Editor", "recovery-"+hex.EncodeToString(sum[:8])+".bin")
}

func (s *server) handleRecovery(w http.ResponseWriter, r *http.Request) {
	p := s.recoveryPath()
	if p == "" {
		httpErr(w, 400, "no game folder")
		return
	}
	switch r.Method {
	case http.MethodGet:
		b, err := os.ReadFile(p)
		if err != nil {
			w.WriteHeader(http.StatusNoContent) // nothing to recover
			return
		}
		w.Header().Set("Content-Type", "application/octet-stream")
		_, _ = w.Write(b)
	case http.MethodPut, http.MethodPost:
		b, err := io.ReadAll(io.LimitReader(r.Body, 1<<30))
		if err != nil {
			httpErr(w, 400, err.Error())
			return
		}
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			httpErr(w, 500, err.Error())
			return
		}
		tmp := p + ".tmp"
		if err := os.WriteFile(tmp, b, 0o644); err != nil {
			httpErr(w, 500, err.Error())
			return
		}
		if err := os.Rename(tmp, p); err != nil {
			httpErr(w, 500, err.Error())
			return
		}
		w.WriteHeader(http.StatusNoContent)
	case http.MethodDelete:
		_ = os.Remove(p)
		w.WriteHeader(http.StatusNoContent)
	default:
		httpErr(w, 405, "method")
	}
}
