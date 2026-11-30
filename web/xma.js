/* XMA2 decoder (Xbox 360 audio: one stream of 1 or 2 channels in 2048-byte packets), used to play the
 * Xbox 360 release's announcer and other recordings.
 * JavaScript port of the XMA path of FFmpeg's WMA Pro decoder (libavcodec/wmaprodec.c, wmaprodata.h, wma.c,
 * mdct_template.c, float_dsp.c):
 *   Copyright (c) 2007 Baptiste Coudurier, Benjamin Larsson, Ulion
 *   Copyright (c) 2008 - 2011 Sascha Sommer, Benjamin Larsson
 *   Copyright (c) 2002-2007 The FFmpeg Project; Copyright (c) 2002 Fabrice Bellard;
 *   Copyright 2005 Balatoni Denes, 2006 Loren Merritt
 * Licensed under the GNU Lesser General Public License, version 2.1 or later (as the original).
 * This file is a separate module of Bigs 2 Editor; it may be replaced or modified independently.
 */
(function(root){
'use strict';
/* tables from libavcodec/wmaprodata.h */
const T={
critical_freq:[100,200,300,400,510,630,770,920,1080,1270,1480,1720,2000,2320,2700,3150,3700,4400,5300,6400,7700,9500,12000,15500,20675,28575,41375,63875],
scale_huffcodes:[58937,59074,59073,59072,58943,58942,58941,58940,58939,58938,58936,58935,58934,58933,58932,58930,58931,58912,29563,58896,58897,58898,58899,58900,58901,58902,58903,58904,58905,58906,58907,58908,58909,58910,58911,59075,58913,58914,58915,58916,58917,58918,58919,58920,58921,58922,58923,58924,58925,58926,58927,58928,58929,7391,3680,921,231,29,0,1,1,1,2,6,2,7,6,15,56,114,922,59076,59077,59078,59079,59080,59081,59082,59083,59084,59085,59086,59087,59088,59089,59090,59091,59092,59093,59094,59095,59096,59097,59098,59099,59100,59101,59102,59103,59104,59105,59106,59107,59108,59109,59110,59111,59112,59113,59114,59115,59116,59117,59118,59119,59120,59121,59122,59123,59124,59125],
scale_huffbits:[19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,18,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,16,15,13,11,8,5,2,1,3,5,6,6,7,7,7,9,10,13,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19],
scale_rl_huffcodes:[268,1,1113642,3,3,1,19,32,41,20,22,69,73,47,66,142,143,297,9,13,1196,44,1377,742,2172,738,2396,24,1,22,68,42,7,345,323,296,346,301,43,160,322,298,751,1199,2173,19177,17401,103,409,11013,5507,8702,1113644,4,46,269,10,580,23,581,17,270,300,42,47,289,70,2174,186,50,34800,22236,748,17402,11119,19176,695,1113643,1,81,16,750,2972,9590,408,22237,205,2752,368,19183,45,1197,8703,1487,11012,1113641,1113640,749,11892,139204,19182,69603,556823,0,151,739,2778,9589,5947,17403,11893,1113645,5558,1388,87,291,288,542,370,689],
scale_rl_huffbits:[9,2,21,2,4,5,5,6,6,7,7,7,7,6,7,8,8,9,10,10,11,12,11,12,12,12,12,11,4,5,7,8,9,9,9,9,9,9,8,8,9,9,12,11,12,15,15,13,15,14,13,14,21,5,6,9,10,10,11,10,11,9,9,6,8,9,7,12,10,12,16,15,12,15,14,15,10,21,6,7,11,12,14,14,15,15,14,12,11,15,12,11,14,13,14,21,21,12,16,18,15,17,20,7,8,12,12,14,15,15,16,21,13,11,7,9,9,10,11,10],
scale_rl_run:[0,0,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,0,1,2,3,4,5,6,7,8,9,10,0,1,0,1,0,1],
scale_rl_level:[0,0,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,7,7,8,8,9,9],
coef0_huffcodes:[74,43,0,3,6,9,15,16,22,17,22,40,47,38,41,69,85,93,66,78,81,94,141,168,173,128,150,159,170,190,284,339,344,368,260,269,261,259,303,375,373,343,372,549,571,525,543,641,635,642,684,765,1103,1144,1101,748,1102,1380,1033,1035,1281,1349,1267,1345,1083,1265,1268,2301,2708,2065,2952,2961,2963,2282,2201,2954,2418,2533,2703,2692,2702,2560,2096,2280,2965,2161,2106,2068,2163,3070,5928,5525,5906,4138,4129,5929,5422,5059,5921,5527,5403,4338,5123,5891,5379,5896,5057,5902,5900,4321,4586,4128,5376,6138,5892,5893,6128,6139,8678,11053,8390,11049,11850,9132,5401,9203,11052,8640,6142,9175,6137,4839,5056,8801,9171,8279,8278,8658,8391,9170,8428,17600,12258,18267,10755,12259,8674,8656,10801,11795,11781,18405,14,36,136,185,268,548,691,643,749,1147,1054,1085,1269,1533,2706,2966,2104,2417,2947,2944,3065,4563,4584,4567,5415,4600,4211,4336,4324,6136,4194,5122,6115,5402,4215,5419,5901,8659,11841,5058,41,169,605,1049,1348,2955,2532,4562,5414,5924,4838,5387,6143,11814,11851,11048,8675,10772,18266,11794,87,574,2704,3056,4210,5378,9174,8429,10800,17607,140,1151,5418,8802,11780,161,1529,371,2165,369,5421,739,6114,685,8641,1145,8679,1055,23630,1347,23631,2705,35213,2967,34630,2416,34629,2949,43094,5423,69262,4325,43095,5903,138513,10840,69263,11840,138515,10841,277029,10754,277025,17601,554056,18404,277024,21546,554057,35212],
coef0_huffbits:[8,7,2,3,3,4,4,5,5,6,6,6,6,7,7,7,7,7,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,13,12,12,12,12,12,12,13,13,13,13,13,13,13,12,12,13,13,13,13,13,13,13,13,14,14,13,13,14,13,13,14,14,14,14,14,14,14,14,14,14,13,14,14,14,14,14,14,14,15,14,15,14,14,14,14,14,14,15,14,14,14,14,14,14,14,15,15,15,15,14,15,15,15,15,15,15,15,15,15,15,15,15,4,7,8,9,10,10,10,11,11,11,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,14,14,14,14,14,14,14,14,14,13,14,15,14,14,6,9,11,12,12,12,13,13,13,13,14,14,14,14,14,14,15,15,15,15,7,10,12,13,14,14,14,15,15,15,8,11,13,14,15,9,12,9,13,10,13,10,14,11,15,11,15,12,15,12,15,12,16,12,17,13,17,13,17,13,18,14,17,14,19,14,18,14,19,14,20,15,20,15,21,15,20,16,21,16],
coef1_huffcodes:[482,127,0,2,8,14,25,47,55,96,108,149,198,240,302,393,421,504,595,778,836,845,1010,1213,1495,1578,1675,1683,1943,2429,2987,3154,3166,3361,3360,3866,4046,4049,4849,5977,6316,6311,6335,6699,7762,7760,7729,8120,9702,9703,11956,11959,12649,12635,12668,12652,13514,13453,16192,15522,16246,19395,19429,16243,19448,19449,24881,25227,25225,25306,25226,25300,27031,25268,26904,31053,32379,32391,32490,31054,27037,31079,27039,25307,32378,32491,47808,38857,50487,50603,53811,54072,47809,53821,77713,54073,64968,53820,64988,64969,64989,54076,3,22,62,195,417,839,1582,2986,3885,6698,7768,12443,15523,23914,25242,27030,31055,32485,47831,50602,50676,64991,64990,100896,100973,108155,107620,155425,129506,129507,10,61,296,967,3108,6307,11953,15538,26911,32377,19,187,846,3348,9725,19431,36,392,2031,53,776,4850,92,1014,9696,109,1688,150,3109,199,3867,243,4863,372,6758,416,12441,484,12651,594,16177,779,19430,838,25339,847,31078,1013,32390,1492,50449,1580,50677,1682,62105,1941,62104,2025,100897,2430,95661,3111,108154,3159,191321,3362,201945,3865,259010,4045,215243,4856,310849,6304,259009,6305,310848,6327,403888,6756,860969,7728,259011,8095,765282,8089,1036032,12442,403889,11958,1530563,12620,430485,12648,765283,13454,1530561,16176,518017,16193,860968,16194,2072067,19394,1530562,16244,1530560,23905,4144133,24880,4144132,25269],
coef1_huffbits:[9,7,2,3,4,4,5,6,6,7,7,8,8,8,9,9,9,9,10,10,10,10,10,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,14,14,14,14,14,14,14,14,14,14,14,14,14,15,15,14,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,16,16,16,16,16,16,16,16,17,16,16,16,16,16,16,16,3,5,6,8,9,10,11,12,12,13,13,14,14,15,15,15,15,15,16,16,16,16,16,17,17,17,17,18,17,17,4,6,9,10,12,13,14,14,15,15,5,8,10,12,14,15,6,9,11,6,10,13,7,10,14,7,11,8,12,8,12,8,13,9,13,9,14,9,14,10,14,10,15,10,15,10,15,10,15,11,16,11,16,11,16,11,16,11,17,12,17,12,17,12,18,12,18,12,18,12,18,13,19,13,18,13,19,13,19,13,20,13,18,13,20,13,20,14,19,14,21,14,19,14,20,14,21,14,19,14,20,14,21,15,21,14,21,15,22,15,22,15],
coef0_run:[0,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,0,1,2,3,4,5,6,7,8,9,0,1,2,3,4,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
coef0_level:[0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28],
coef1_run:[0,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,0,1,2,3,4,5,6,7,8,9,0,1,2,3,4,5,0,1,2,0,1,2,0,1,2,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,0,0],
coef1_level:[0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,5,5,5,6,6,6,7,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,30,30,31,31,32,32,33,33,34,34,35,35,36,36,37,37,38,38,39,39,40,40,41,41,42,42,43,43,44,44,45,45,46,46,47,47,48,48,49,49,50,51,52],
vec4_huffcodes:[25,39,242,954,2352,4711,49,48,151,545,1419,292,235,468,984,1412,868,1119,3942,2353,9421,47,57,232,707,1930,55,41,132,433,237,134,249,939,491,2236,286,243,544,1418,236,142,299,490,281,1200,1201,952,1681,869,493,1178,3753,3752,2237,9420,38,53,219,708,1970,56,43,127,435,244,145,278,955,533,2354,45,42,138,478,40,32,92,144,104,494,233,141,298,135,93,280,841,495,483,2233,240,211,532,1179,218,137,293,535,301,1680,148,125,287,126,89,295,421,273,248,1117,953,601,1408,705,479,1413,534,355,432,964,2232,1931,1877,1409,3943,0],
vec4_huffbits:[5,6,8,10,12,13,6,6,8,10,11,9,8,9,10,11,10,11,12,12,14,6,6,8,10,11,6,6,8,9,8,8,8,10,9,12,9,8,10,11,8,8,9,9,9,11,11,10,11,10,9,11,12,12,12,14,6,6,8,10,11,6,6,7,9,8,8,9,10,10,12,6,6,8,9,6,6,7,8,7,9,8,8,9,8,7,9,10,9,9,12,8,8,10,11,8,8,9,10,9,11,8,7,9,7,7,9,9,9,8,11,10,10,11,10,9,11,10,9,9,10,12,11,11,11,12,1],
vec2_huffcodes:[85,28,26,43,40,103,139,57,368,269,677,71,1124,1687,1315,2251,27,14,0,16,18,54,72,76,194,155,369,59,548,842,726,25,15,2,20,23,6,93,84,199,180,402,270,563,67,44,15,19,6,47,44,104,119,223,273,420,362,676,39,17,24,45,15,74,64,151,31,283,34,365,102,53,5,43,73,9,117,203,170,391,262,138,71,96,110,29,116,196,30,280,423,56,66,83,118,168,202,130,272,397,301,185,200,222,28,171,275,396,271,154,165,183,282,390,422,601,339,394,403,32,268,70,58,263,329,364,727,549,600,790,1686,791,66,1314,656,2250,1],
vec2_huffbits:[7,6,6,6,7,7,8,9,9,10,10,11,11,11,12,12,6,4,5,5,6,6,7,8,8,9,9,10,10,10,11,6,4,5,5,6,7,7,8,8,9,9,10,10,11,6,5,5,6,6,7,7,8,8,9,9,10,10,7,6,6,6,7,7,8,8,9,9,10,10,7,6,7,7,7,8,8,8,9,9,10,8,7,7,7,8,8,8,9,9,9,9,8,8,8,8,8,9,9,9,9,8,8,8,9,9,9,9,10,9,9,9,9,9,9,10,9,9,9,10,10,11,10,10,10,10,11,10,10,10,11,10,11,12,11,12,3],
vec1_huffcodes:[26,3,23,16,12,9,5,0,13,10,9,12,15,2,4,7,11,15,28,6,16,21,28,34,59,14,25,35,52,54,58,71,8,10,30,49,55,80,83,107,111,140,232,234,235,22,62,63,108,137,138,163,164,212,221,236,238,282,466,36,37,46,39,194,192,218,219,273,324,278,330,325,440,427,474,478,475,479,566,567,934,935,77,76,94,95,387,386,390,545,391,544,558,559,662,852,663,853,882,883,22],
vec1_huffbits:[7,6,5,5,5,5,5,5,4,4,4,4,4,5,5,5,5,5,5,6,6,6,6,6,6,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,5],
symbol_to_vec4:[0,1,2,3,4,5,16,17,18,19,20,32,33,34,35,48,49,50,64,65,80,256,257,258,259,260,272,273,274,275,288,289,290,304,305,320,512,513,514,515,528,529,530,544,545,560,768,769,770,784,785,800,1024,1025,1040,1280,4096,4097,4098,4099,4100,4112,4113,4114,4115,4128,4129,4130,4144,4145,4160,4352,4353,4354,4355,4368,4369,4370,4384,4385,4400,4608,4609,4610,4624,4625,4640,4864,4865,4880,5120,8192,8193,8194,8195,8208,8209,8210,8224,8225,8240,8448,8449,8450,8464,8465,8480,8704,8705,8720,8960,12288,12289,12290,12304,12305,12320,12544,12545,12560,12800,16384,16385,16400,16640,20480,0],
symbol_to_vec2:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,32,33,34,35,36,37,38,39,40,41,42,43,44,45,48,49,50,51,52,53,54,55,56,57,58,59,60,64,65,66,67,68,69,70,71,72,73,74,75,80,81,82,83,84,85,86,87,88,89,90,96,97,98,99,100,101,102,103,104,105,112,113,114,115,116,117,118,119,120,128,129,130,131,132,133,134,135,144,145,146,147,148,149,150,160,161,162,163,164,165,176,177,178,179,180,192,193,194,195,208,209,210,224,225,240,0],
};
/* ---------- bit reader (MSB first; reads past the end give zeros and stop 8 bits after it, like FFmpeg's safe reader) ---------- */
function Bits(buf,sizeBits,byteOff){this.b=buf;this.o=byteOff||0;this.size=sizeBits;this.i=0}
Bits.prototype.bit=function(){const i=this.i,p=this.o+(i>>3),v=i<this.size&&p<this.b.length?(this.b[p]>>(7-(i&7)))&1:0;if(this.i<this.size+8)this.i++;return v};
Bits.prototype.get=function(n){let v=0;for(let k=0;k<n;k++)v=v*2+this.bit();return v};
Bits.prototype.sget=function(n){const v=this.get(n);return v>=2**(n-1)?v-2**n:v};
Bits.prototype.show=function(n){const i=this.i,v=this.get(n);this.i=i;return v};
Bits.prototype.skip=function(n){this.i=Math.max(0,Math.min(this.size+8,this.i+n))};
Bits.prototype.count=function(){return this.i};

/* ---------- Huffman codes as binary trees (symbol = index in the table) ---------- */
function Vlc(codes,bits){const L=[0],R=[0],S=[-1];
  for(let s=0;s<codes.length;s++){let n=0;for(let k=bits[s]-1;k>=0;k--){const side=(codes[s]>>>k)&1?R:L;if(!side[n]){L.push(0);R.push(0);S.push(-1);side[n]=L.length-1}n=side[n]}S[n]=s}
  this.L=Int32Array.from(L);this.R=Int32Array.from(R);this.S=Int32Array.from(S)}
Vlc.prototype.read=function(gb){let n=0;for(let k=0;k<32;k++){n=gb.bit()?this.R[n]:this.L[n];if(!n)return -1;if(this.S[n]>=0)return this.S[n]}return -1};
let V=null;
function vlcs(){if(V)return V;V={sf:new Vlc(T.scale_huffcodes,T.scale_huffbits),sfrl:new Vlc(T.scale_rl_huffcodes,T.scale_rl_huffbits),
  coef:[new Vlc(T.coef0_huffcodes,T.coef0_huffbits),new Vlc(T.coef1_huffcodes,T.coef1_huffbits)],
  v4:new Vlc(T.vec4_huffcodes,T.vec4_huffbits),v2:new Vlc(T.vec2_huffcodes,T.vec2_huffbits),v1:new Vlc(T.vec1_huffcodes,T.vec1_huffbits)};return V}

/* ---------- inverse MDCT (ff_imdct_half: pre-rotation, complex inverse FFT of n/4 points, post-rotation) ---------- */
const MD={};
function mdct(nbits,scale){const k=nbits+':'+scale;if(MD[k])return MD[k];const n=1<<nbits,n4=n>>2,sc=Math.sqrt(Math.abs(scale)),tc=new Float64Array(n4),ts=new Float64Array(n4);
  for(let i=0;i<n4;i++){const a=2*Math.PI*(i+1/8)/n;tc[i]=-Math.cos(a)*sc;ts[i]=-Math.sin(a)*sc}
  const m=n4,rev=new Uint32Array(m),bits=Math.log2(m);for(let i=0;i<m;i++){let r=0;for(let b=0;b<bits;b++)r|=((i>>b)&1)<<(bits-1-b);rev[i]=r}
  return MD[k]={n,tc,ts,rev,re:new Float64Array(m),im:new Float64Array(m)}}
function ifft(re,im,rev){const n=re.length;for(let i=0;i<n;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let size=2;size<=n;size<<=1){const h=size>>1,a=2*Math.PI/size;for(let s=0;s<n;s+=size)for(let k=0;k<h;k++){const wr=Math.cos(a*k),wi=Math.sin(a*k),p=s+k,q=p+h,xr=re[q]*wr-im[q]*wi,xi=re[q]*wi+im[q]*wr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi}}}
function imdctHalf(M,out,oo,inp){const {n,tc,ts,rev,re,im}=M,n2=n>>1,n4=n>>2,n8=n>>3;
  for(let k=0;k<n4;k++){const a=inp[n2-1-2*k],b=inp[2*k];re[k]=a*tc[k]-b*ts[k];im[k]=a*ts[k]+b*tc[k]}
  ifft(re,im,rev);
  for(let k=0;k<n8;k++){const p=n8-k-1,q=n8+k;
    const r0=im[p]*ts[p]-re[p]*tc[p],i1=im[p]*tc[p]+re[p]*ts[p],r1=im[q]*ts[q]-re[q]*tc[q],i0=im[q]*tc[q]+re[q]*ts[q];
    out[oo+2*p]=r0;out[oo+2*p+1]=i0;out[oo+2*q]=r1;out[oo+2*q+1]=i1}}
const SINE={};function sine(n){return SINE[n]||(SINE[n]=Float32Array.from({length:n},(_,i)=>Math.sin((i+.5)*(Math.PI/(2*n)))))}

/* ---------- one XMA stream (1 or 2 channels): WMAProDecodeCtx ---------- */
const MAX_BANDS=29,MAX_SUBFRAMES=32,MAX_FRAMESIZE=32768,BLOCK_MIN_BITS=6;
/* the banks' rate fields are a few Hz off the real XMA rates (23997, 48029...): use the nearest standard one */
const stdRate=r=>[24000,32000,44100,48000].reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a);
function Stream(channels,rate){vlcs();const s=this;rate=stdRate(rate);
  s.nb_channels=channels;s.decode_flags=0x10d6;s.bits_per_sample=16;s.log2_frame_size=11+4;s.samples_per_frame=512;
  s.len_prefix=s.decode_flags&0x40;s.dynamic_range_compression=s.decode_flags&0x80;
  const log2_max=(s.decode_flags&0x38)>>3;s.max_num_subframes=1<<log2_max;s.max_subframe_len_bit=s.max_num_subframes===16||s.max_num_subframes===4?1:0;
  s.subframe_len_bits=Math.floor(Math.log2(log2_max))+1;const nsizes=log2_max+1;s.min_samples_per_subframe=s.samples_per_frame/s.max_num_subframes;
  const r=rate>44100?48000:rate>32000?44100:rate>24000?32000:24000;
  s.num_sfb=[];s.sfb_offsets=[];
  for(let i=0;i<nsizes;i++){const len=s.samples_per_frame>>i,o=[0];let band=1;
    for(let x=0;x<MAX_BANDS-1&&o[band-1]<len;x++){let off=Math.floor(len*2*T.critical_freq[x]/r)+2;off&=~3;if(off>o[band-1])o[band++]=off;if(off>=len)break}
    o[band-1]=len;s.num_sfb[i]=band-1;s.sfb_offsets[i]=o}
  s.sf_offsets=[];for(let i=0;i<nsizes;i++){s.sf_offsets[i]=[];for(let x=0;x<nsizes;x++)s.sf_offsets[i][x]=[];
    for(let b=0;b<s.num_sfb[i];b++){const off=((s.sfb_offsets[i][b]+s.sfb_offsets[i][b+1]-1)<<i)>>1;
      for(let x=0;x<nsizes;x++){let v=0;while((s.sfb_offsets[x][v+1]<<x)<off)v++;s.sf_offsets[i][x][b]=v}}}
  s.channel=[];for(let c=0;c<channels;c++)s.channel.push({prev_block_len:s.samples_per_frame,num_subframes:0,subframe_len:new Int32Array(MAX_SUBFRAMES),subframe_offset:new Int32Array(MAX_SUBFRAMES),
    cur_subframe:0,decoded_samples:0,grouped:0,quant_step:0,reuse_sf:0,scale_factor_step:0,max_scale_factor:0,saved:[new Int32Array(MAX_BANDS),new Int32Array(MAX_BANDS)],
    scale_factor_idx:0,sf:null,table_idx:0,co:0,num_vec_coeffs:0,transmit_coefs:0,out:new Float32Array(8192+4096)});
  s.chgroup=[];for(let i=0;i<channels;i++)s.chgroup.push({num_channels:0,transform:0,transform_band:new Int8Array(MAX_BANDS),matrix:new Float32Array(4),data:[]});
  s.frame_data=new Uint8Array(MAX_FRAMESIZE+64);s.put=0;s.tmp=new Float32Array(8192);
  s.packet_loss=1;s.packet_done=0;s.eof_done=0;s.skip_packets=0;s.num_saved_bits=0;s.frame_offset=0;s.packet_offset=0;s.next_packet_start=0;s.buf_bit_size=0;
  s.gb=new Bits(s.frame_data,0);s.pgb=null;s.frames=[]}

Stream.prototype.subframeLength=function(offset){const s=this,gb=s.gb;
  if(offset===s.samples_per_frame-s.min_samples_per_subframe)return s.min_samples_per_subframe;
  if(s.gb.size-gb.count()<1)return -1;let shift=0;
  if(s.max_subframe_len_bit){if(gb.bit())shift=1+gb.get(s.subframe_len_bits-1)}else shift=gb.get(s.subframe_len_bits);
  const len=s.samples_per_frame>>shift;return len<s.min_samples_per_subframe||len>s.samples_per_frame?-1:len};

Stream.prototype.tileHdr=function(){const s=this,gb=s.gb,num=new Int32Array(s.nb_channels),contains=new Uint8Array(s.nb_channels);let chs=s.nb_channels,fixed=0,minLen=0;
  for(const ch of s.channel)ch.num_subframes=0;
  if(s.max_num_subframes===1||gb.bit())fixed=1;
  do{for(let c=0;c<s.nb_channels;c++){if(num[c]===minLen)contains[c]=fixed||chs===1||minLen===s.samples_per_frame-s.min_samples_per_subframe?1:gb.bit();else contains[c]=0}
    const len=s.subframeLength(minLen);if(len<=0)return -1;minLen+=len;
    for(let c=0;c<s.nb_channels;c++){const ch=s.channel[c];
      if(contains[c]){if(ch.num_subframes>=MAX_SUBFRAMES)return -1;ch.subframe_len[ch.num_subframes]=len;num[c]+=len;++ch.num_subframes;if(num[c]>s.samples_per_frame)return -1}
      else if(num[c]<=minLen){if(num[c]<minLen){chs=0;minLen=num[c]}++chs}}
  }while(minLen<s.samples_per_frame);
  for(const ch of s.channel){let o=0;for(let i=0;i<ch.num_subframes;i++){ch.subframe_offset[i]=o;o+=ch.subframe_len[i]}}return 0};

Stream.prototype.channelTransform=function(){const s=this,gb=s.gb;s.num_chgroups=0;
  if(s.nb_channels>1){let remaining=s.channels_for_cur_subframe;if(gb.bit())return -1; // "channel transform bit": not supported by FFmpeg either
    for(s.num_chgroups=0;remaining&&s.num_chgroups<s.channels_for_cur_subframe;s.num_chgroups++){const g=s.chgroup[s.num_chgroups];g.data=[];g.num_channels=0;g.transform=0;
      // at most 2 channels per XMA stream, so the channel mask is never coded
      g.num_channels=remaining;for(let i=0;i<s.channels_for_cur_subframe;i++){const ci=s.idx[i],ch=s.channel[ci];if(!ch.grouped)g.data.push(ch);ch.grouped=1}
      if(g.num_channels===2){if(gb.bit()){if(gb.bit())return -1}else{g.transform=1;g.matrix.set(s.nb_channels===2?[1,-1,1,1]:[.70703125,-.70703125,.70703125,.70703125])}}
      if(g.transform){if(!gb.bit()){for(let i=0;i<s.num_bands;i++)g.transform_band[i]=gb.bit()}else g.transform_band.fill(1,0,s.num_bands)}
      remaining-=g.num_channels}}
  return 0};

Stream.prototype.coeffs=function(c){const s=this,gb=s.gb,ci=s.channel[c],out=ci.out,co=ci.co,V_=V;let rl=0,cur=0,zeros=0;
  const tbl=gb.bit(),vlc=V_.coef[tbl],run=tbl?T.coef1_run:T.coef0_run,level=tbl?T.coef1_level:T.coef0_level,vals=[0,0,0,0];
  while((s.transmit_num_vec_coeffs||!rl)&&cur+3<ci.num_vec_coeffs){let idx=V_.v4.read(gb);
    if(idx===T.vec4_huffbits.length-1){for(let i=0;i<4;i+=2){idx=V_.v2.read(gb);
        if(idx===T.vec2_huffbits.length-1){let v0=V_.v1.read(gb);if(v0===T.vec1_huffbits.length-1)v0+=largeVal(gb);let v1=V_.v1.read(gb);if(v1===T.vec1_huffbits.length-1)v1+=largeVal(gb);vals[i]=v0;vals[i+1]=v1}
        else{vals[i]=T.symbol_to_vec2[idx]>>4;vals[i+1]=T.symbol_to_vec2[idx]&15}}}
    else{const v=T.symbol_to_vec4[idx];vals[0]=v>>12;vals[1]=(v>>8)&15;vals[2]=(v>>4)&15;vals[3]=v&15}
    for(let i=0;i<4;i++){if(vals[i]){out[co+cur]=gb.bit()?vals[i]:-vals[i];zeros=0}else{out[co+cur]=0;if(++zeros>s.subframe_len>>8)rl=1}++cur}}
  if(cur<s.subframe_len){out.fill(0,co+cur,co+s.subframe_len);runLevel(gb,vlc,level,run,out,co,cur,s.subframe_len,s.subframe_len,s.esc_len)}
  return 0};
function largeVal(gb){let n=8;if(gb.bit()){n+=8;if(gb.bit()){n+=8;if(gb.bit())n+=7}}return gb.get(n)}
function runLevel(gb,vlc,level,run,ptr,po,offset,num,blockLen,lenBits){const mask=blockLen-1;
  for(;offset<num;offset++){const code=vlc.read(gb);
    if(code>1){offset+=run[code];ptr[po+(offset&mask)]=gb.bit()?level[code]:-level[code]}
    else if(code===1)break;
    else{const lv=largeVal(gb);if(gb.bit()){if(gb.bit()){if(gb.bit())return -1;offset+=gb.get(lenBits)+4}else offset+=gb.get(2)+1}ptr[po+(offset&mask)]=gb.bit()?lv:-lv}}
  return offset>num?-1:0}

Stream.prototype.scaleFactors=function(){const s=this,gb=s.gb;
  for(let i=0;i<s.channels_for_cur_subframe;i++){const c=s.idx[i],ch=s.channel[c];ch.sf=ch.saved[ch.scale_factor_idx?0:1];const sf=ch.sf;
    if(ch.reuse_sf){const so=s.sf_offsets[s.table_idx][ch.table_idx];for(let b=0;b<s.num_bands;b++)sf[b]=ch.saved[ch.scale_factor_idx][so[b]]}
    if(!ch.cur_subframe||gb.bit()){
      if(!ch.reuse_sf){ch.scale_factor_step=gb.get(2)+1;let val=Math.floor(45/ch.scale_factor_step);for(let b=0;b<s.num_bands;b++){val+=V.sf.read(gb)-60;sf[b]=val}}
      else{for(let b=0;b<s.num_bands;b++){const idx=V.sfrl.read(gb);let skip,val,sign;
          if(!idx){const code=gb.get(14);val=code>>6;sign=(code&1)-1;skip=(code&0x3f)>>1}else if(idx===1)break;else{skip=T.scale_rl_run[idx];val=T.scale_rl_level[idx];sign=gb.bit()-1}
          b+=skip;if(b>=s.num_bands)return -1;sf[b]+=(val^sign)-sign}}
      ch.scale_factor_idx=ch.scale_factor_idx?0:1;ch.table_idx=s.table_idx;ch.reuse_sf=1}
    ch.max_scale_factor=sf[0];for(let b=1;b<s.num_bands;b++)if(sf[b]>ch.max_scale_factor)ch.max_scale_factor=sf[b]}
  return 0};

Stream.prototype.inverseChannelTransform=function(){const s=this,sfb=s.cur_sfb_offsets;
  for(let i=0;i<s.num_chgroups;i++){const g=s.chgroup[i];if(!g.transform)continue;const n=g.num_channels,d=g.data,m=g.matrix;
    for(let b=0;b<s.num_bands;b++){const y0=sfb[b],y1=Math.min(sfb[b+1],s.subframe_len);
      if(g.transform_band[b]===1){for(let y=y0;y<y1;y++){const a=d[0].out[d[0].co+y],c=n>1?d[1].out[d[1].co+y]:0;
          if(n===2){d[0].out[d[0].co+y]=Math.fround(Math.fround(a*m[0])+Math.fround(c*m[1]));d[1].out[d[1].co+y]=Math.fround(Math.fround(a*m[2])+Math.fround(c*m[3]))}}}
      else if(s.nb_channels===2){for(const ch of d)for(let y=y0;y<y1;y++)ch.out[ch.co+y]*=181/128}}}};

Stream.prototype.window=function(){const s=this;
  for(let i=0;i<s.channels_for_cur_subframe;i++){const ch=s.channel[s.idx[i]],o=ch.out;let winlen=ch.prev_block_len,start=ch.co-(winlen>>1);
    if(s.subframe_len<winlen){start+=(winlen-s.subframe_len)>>1;winlen=s.subframe_len}
    const w=sine(winlen),len=winlen>>1,d=start+len,s1=start+len;
    for(let k=-len,j=len-1;k<0;k++,j--){const s0=o[d+k],x1=o[s1+j],wi=w[len+k],wj=w[len+j];o[d+k]=s0*wj-x1*wi;o[d+j]=s0*wi+x1*wj}
    ch.prev_block_len=s.subframe_len}};

Stream.prototype.subframe=function(){const s=this,gb=s.gb;let offset=s.samples_per_frame,len=s.samples_per_frame,total=s.samples_per_frame*s.nb_channels,transmit=0;
  s.subframe_offset_bits=gb.count();
  for(const ch of s.channel){ch.grouped=0;if(offset>ch.decoded_samples){offset=ch.decoded_samples;len=ch.subframe_len[ch.cur_subframe]}}
  s.channels_for_cur_subframe=0;s.idx=[];
  for(let i=0;i<s.nb_channels;i++){const ch=s.channel[i];total-=ch.decoded_samples;
    if(offset===ch.decoded_samples&&len===ch.subframe_len[ch.cur_subframe]){total-=ch.subframe_len[ch.cur_subframe];ch.decoded_samples+=ch.subframe_len[ch.cur_subframe];s.idx.push(i);++s.channels_for_cur_subframe}}
  if(!total)s.parsed_all_subframes=1;
  s.table_idx=Math.floor(Math.log2(s.samples_per_frame/len));s.num_bands=s.num_sfb[s.table_idx];s.cur_sfb_offsets=s.sfb_offsets[s.table_idx];
  offset+=s.samples_per_frame>>1;for(const i of s.idx)s.channel[i].co=offset;
  s.subframe_len=len;s.esc_len=Math.floor(Math.log2(len-1))+1;
  if(gb.bit()){let fill=gb.get(2);if(!fill){const l=gb.get(4);fill=(l?gb.get(l):0)+1}if(gb.count()+fill>s.num_saved_bits)return -1;gb.skip(fill)}
  if(gb.bit())return -1; // reserved bit
  if(s.channelTransform()<0)return -1;
  for(const i of s.idx){const ch=s.channel[i];if((ch.transmit_coefs=gb.bit()))transmit=1}
  if(transmit){let quant=90*s.bits_per_sample>>4;
    if((s.transmit_num_vec_coeffs=gb.bit())){const nb=Math.floor(Math.log2(Math.floor((len+3)/4)))+1;for(const i of s.idx){const n=gb.get(nb)<<2;if(n>len)return -1;s.channel[i].num_vec_coeffs=n}}
    else for(const i of s.idx)s.channel[i].num_vec_coeffs=len;
    let step=gb.sget(6);quant+=step;
    if(step===-32||step===31){const sign=(step===31)-1;let q=0;while(gb.count()+5<s.num_saved_bits&&(step=gb.get(5))===31)q+=31;quant+=((q+step)^sign)-sign}
    if(s.channels_for_cur_subframe===1)s.channel[s.idx[0]].quant_step=quant;
    else{const ml=gb.get(3);for(const i of s.idx){const ch=s.channel[i];ch.quant_step=quant;if(gb.bit()){if(ml)ch.quant_step+=gb.get(ml)+1;else ++ch.quant_step}}}
    if(s.scaleFactors()<0)return -1}
  for(const i of s.idx){const ch=s.channel[i];if(ch.transmit_coefs&&gb.count()<s.num_saved_bits)s.coeffs(i);else ch.out.fill(0,ch.co,ch.co+len)}
  if(transmit){const M=mdct(Math.log2(len)+1,1/(1<<(Math.log2(len)-1))/(1<<(s.bits_per_sample-1)));s.inverseChannelTransform();
    for(const i of s.idx){const ch=s.channel[i],sf=ch.sf,tmp=s.tmp;
      for(let b=0;b<s.num_bands;b++){const end=Math.min(s.cur_sfb_offsets[b+1],len),q=Math.fround(10**((ch.quant_step-(ch.max_scale_factor-sf[b])*ch.scale_factor_step)/20));
        for(let k=s.cur_sfb_offsets[b];k<end;k++)tmp[k]=ch.out[ch.co+k]*q}
      imdctHalf(M,ch.out,ch.co,tmp)}}
  s.window();
  for(const i of s.idx){const ch=s.channel[i];if(ch.cur_subframe>=ch.num_subframes)return -1;++ch.cur_subframe}
  return 0};

Stream.prototype.frame=function(){const s=this,gb=s.gb;let len=0;
  if(s.len_prefix)len=gb.get(s.log2_frame_size);
  if(s.tileHdr()){s.packet_loss=1;return 0}
  if(s.nb_channels>1&&gb.bit()){if(gb.bit())gb.skip(4*s.nb_channels*s.nb_channels)}
  if(s.dynamic_range_compression)s.drc_gain=gb.get(8);
  if(gb.bit()){if(gb.bit()){const v=gb.get(10);if(s.start_skip==null)s.start_skip=v}if(gb.bit())s.end_skip=gb.get(10)} // start / end skip (av_log2(samples_per_frame * 2) bits)
  s.parsed_all_subframes=0;for(const ch of s.channel){ch.decoded_samples=0;ch.cur_subframe=0;ch.reuse_sf=0}
  while(!s.parsed_all_subframes){if(s.subframe()<0){s.packet_loss=1;return 0}}
  const spf=s.samples_per_frame;s.frames.push(s.channel.map(ch=>ch.out.slice(0,spf)));
  for(const ch of s.channel)ch.out.copyWithin(0,spf,spf+(spf>>1));
  if(s.len_prefix){if(len!==gb.count()-s.frame_offset+2){s.packet_loss=1;return 0}gb.skip(len-(gb.count()-s.frame_offset)-1)}
  else while(gb.count()<s.num_saved_bits&&gb.bit()===0){}
  return gb.bit()};

/* the bit reservoir: frames can continue from one 2048-byte packet into the next */
Stream.prototype.putBits=function(n,v){for(let k=n-1;k>=0;k--){const bit=Math.floor(v/2**k)&1,p=this.put>>3;if(bit)this.frame_data[p]|=0x80>>(this.put&7);else this.frame_data[p]&=~(0x80>>(this.put&7));this.put++}};
Stream.prototype.copyBits=function(src,byteOff,n){for(let k=0;k<n;k++){const p=byteOff+(k>>3),bit=p<src.length?(src[p]>>(7-(k&7)))&1:0;this.putBits(1,bit)}};
Stream.prototype.saveBits=function(gb,len,append){const s=this;let buflen;
  if(!append){s.frame_offset=gb.count()&7;s.num_saved_bits=s.frame_offset;s.put=0;buflen=(s.num_saved_bits+len+7)>>3}else buflen=(s.put+len+7)>>3;
  if(len<=0||buflen>MAX_FRAMESIZE){s.packet_loss=1;return}
  s.num_saved_bits+=len;
  if(!append)s.copyBits(gb.b,gb.o+(gb.count()>>3),s.num_saved_bits);
  else{const align=Math.min(8-(gb.count()&7),len);s.putBits(align,gb.get(align));len-=align;s.copyBits(gb.b,gb.o+(gb.count()>>3),len)}
  gb.skip(len);
  s.gb=new Bits(s.frame_data,s.num_saved_bits);s.gb.skip(s.frame_offset)};

/* decode_packet for XMA2: `data` from byte `off` to `end` is what is left of the current packet; returns the bytes used (< 0 on error) */
Stream.prototype.packet=function(data,off,end){const s=this,size=end-off;let gb;
  if(!size){s.packet_done=0;if(s.eof_done)return 0;
    const spf=s.samples_per_frame;s.frames.push(s.channel.map(ch=>{const o=new Float32Array(spf);o.set(ch.out.subarray(0,spf>>1));return o}));s.eof_done=1;s.packet_done=1;return 0}
  if(s.packet_done||s.packet_loss){s.packet_done=0;
    s.next_packet_start=size-Math.min(size,2048);const bs=Math.min(size,2048);s.buf_bit_size=bs<<3;
    gb=s.pgb=new Bits(data,s.buf_bit_size,off);gb.get(6); // number of frames
    let prev=gb.get(s.log2_frame_size);gb.skip(3);s.skip_packets=gb.get(8);
    if(prev>0){const rem=s.buf_bit_size-gb.count();if(prev>=rem){prev=rem;s.packet_done=1}s.saveBits(gb,prev,1);if(!s.packet_loss)s.frame()}
    if(s.packet_loss){s.num_saved_bits=0;s.packet_loss=0}}
  else{if(size<s.next_packet_start){s.packet_loss=1;return -1}
    s.buf_bit_size=(size-s.next_packet_start)<<3;gb=s.pgb=new Bits(data,s.buf_bit_size,off);gb.skip(s.packet_offset);let fs;
    const rem=s.buf_bit_size-gb.count();
    if(s.len_prefix&&rem>s.log2_frame_size&&(fs=gb.show(s.log2_frame_size))&&fs<=rem){s.saveBits(gb,fs,0);if(!s.packet_loss)s.packet_done=!s.frame()}
    else if(!s.len_prefix&&s.num_saved_bits>s.gb.count())s.packet_done=!s.frame();
    else s.packet_done=1}
  if(s.buf_bit_size-gb.count()<0)s.packet_loss=1;
  if(s.packet_done&&!s.packet_loss&&s.buf_bit_size-gb.count()>0)s.saveBits(gb,s.buf_bit_size-gb.count(),0);
  s.packet_offset=gb.count()&7;if(s.packet_loss)return -1;return gb.count()>>3};

/* xma_decode_packet for one stream, then FFmpeg's loop that hands a packet back until it is used up */
Stream.prototype.feed=function(data,off,end){const s=this;
  if(s.packet_done||s.packet_loss){const skip=s.skip_packets>0;s.skip_packets=Math.max(0,s.skip_packets-1);if(skip)return 2048}
  return s.packet(data,off,end)};
Stream.prototype.decodePacket=function(data,off){let p=off;const end=off+2048;
  for(let guard=0;guard<4096;guard++){const r=this.feed(data,p,end);if(r<0||r>=end-p)return;p+=r}};
Stream.prototype.drain=function(){this.feed(null,0,0)};

/* Decode a recording: consecutive 2048-byte XMA2 packets of one stream with `channels` (1 or 2) channels.
   Returns one Float32Array per channel (samples in -1..1). */
function decode(data,channels,rate){const s=new Stream(channels,rate);
  for(let o=0;o+2048<=data.length;o+=2048)s.decodePacket(data,o);s.drain();return collect(s,channels)}
async function decodeAsync(data,channels,rate,onProgress){const s=new Stream(channels,rate),n=Math.floor(data.length/2048);
  for(let k=0;k<n;k++){s.decodePacket(data,k*2048);if(k%64===63){onProgress&&onProgress(k/n);await new Promise(r=>setTimeout(r,0))}}
  s.drain();return collect(s,channels)}
/* trimmed like FFmpeg 8 does: the decoder delay (start skip, else 512, + 64) and the padding after the end (end skip + 320) */
function collect(s,channels){const spf=s.samples_per_frame,n=s.frames.length*spf,a=Math.min(n,(s.start_skip!=null?s.start_skip:512)+64),b=Math.max(a,n-(s.end_skip!=null?s.end_skip+320:0)),out=[];
  for(let c=0;c<channels;c++){const o=new Float32Array(n);s.frames.forEach((f,i)=>o.set(f[c],i*spf));out.push(o.slice(a,b))}return out}

/* A silent recording: one 2048-byte packet of frames that carry no coefficients (decodes to exact zeros).
   Frame syntax as read by Stream.frame (decode flags 0x10d6): 15-bit length, fixed tiling + one 512-sample subframe,
   [stereo: no post-processing], DRC gain 0, no skip info, subframe: no extended header, reserved 0,
   [stereo: no channel transform, channel pair without decorrelation], no coefficients per channel, one spare bit, trailer bit. */
const MARK='B2ESILENCE',MARK_AT=2048-MARK.length; // the packet's unused end carries this, so the editor finds its own clip again
function silence(channels,rate,seconds){const nf=Math.min(60,Math.max(2,Math.ceil((seconds||.25)*(rate||48000)/512)+1)),out=new Uint8Array(2048);let pos=0;
  const put=(n,v)=>{for(let k=n-1;k>=0;k--){if((v>>k)&1)out[pos>>3]|=0x80>>(pos&7);pos++}};
  const st=channels>1,len=15+2+(st?1:0)+8+1+1+1+(st?3:0)+channels+1+1;
  put(6,nf);put(15,0);put(3,0);put(8,0); // packet header: frames, bits of a frame from the previous packet, (3 bits), packets to skip
  for(let f=0;f<nf;f++){put(15,len);put(1,1);put(1,0);if(st)put(1,0);put(8,0);put(1,0);put(1,0);put(1,0);if(st){put(1,0);put(1,1);put(1,0)}put(channels,0);put(1,0);put(1,f<nf-1?1:0)}
  for(let k=0;k<MARK.length;k++)out[MARK_AT+k]=MARK.charCodeAt(k);
  return out}
const api={decode,decodeAsync,silence,stdRate,MARK,MARK_AT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XMA=api;
})(typeof self!=='undefined'?self:this);
