'use strict';
const campusBuildings=DATA.buildings.filter(b=>b.zone!=='city');
const notes={
 '1047336482':'公共地图将南区浴室标在南看台南翼附近。校方实拍显示此处为露天阶梯，未证实浴室门址、是否在看台内或有独立楼体；这里仅保留地图定位。',
 '1318101659':'沿西大望路可辨北端金色竖字和低柱廊。百度平面及卫星确认有开敞内院；院界、檐高为估算，不作为建筑测绘。',
"1318101655":"西区五排住宅中自北第1排。原始矢量标为公寓；正式楼号和居住对象待门牌或校方资料核实。",
"1318101654":"西区五排住宅中自北第2排。原始矢量标为公寓；正式楼号和居住对象待门牌或校方资料核实。",
"1318101656":"西区五排住宅中自北第3排。原始矢量标为公寓；正式楼号和居住对象待门牌或校方资料核实。",
"1318101657":"西区五排住宅中自北第4排。原始矢量标为公寓；正式楼号和居住对象待门牌或校方资料核实。",
"1318101658":"西区五排住宅中自北第5排。原始矢量标为公寓；正式楼号和居住对象待门牌或校方资料核实。",

"543940615":"北田径场北面的两栋宿舍共用一个连续轮廓。校方三张实拍显示绿玻璃凸窗和浅色封边的弧面梯楼。建筑师速写中朝跑道一翼可辨五排居住窗。北翼层数与全楼最高点尚待测绘。三个天井和两道横接依据项目航拍描绘。",
"543940618":"3 号楼位于北门附近。校方档案记有 2001 年与 1、2、4 号宿舍一同加层。浅绿长坡顶和东端短屋面按项目航拍重建。层数按同组建筑推测，未取得本楼竣工图。",
"543940619":"4 号楼与 3 号楼平行。宿管口述记录加层前楼内已有五层房间，校方档案记有 2001 年加层。六层为两项信息结合本地影像的推测，檐高也为估计。",
"839812060":"2 号楼与 1 号楼平行。西端局部弧形窗在建筑师速写及俯视影像中均可辨认。OSM 标注六层，速写受树木遮挡，实际总层数与尺寸仍待独立核实。",
"1047352421":"1 号楼在 2001 年参加四栋老宿舍加层工程。六层取本楼 OSM 标注，主翼错位、浅绿坡屋面和西端弧形轮廓取自本地影像。层高按外观估计。",
 'm-04':'北侧树带的长条描线与小矩形交叠。位置在模型北门以东，但百度北门地点标记与模型未对齐。虚线仅标原候选范围，边界、用途和高度待核。',
 'm-15':'北侧树带的小矩形与长条描线交叠。原记录称疑似岗亭，缺少能辨认屋面的地面照片。小地图虚线保留其位置，实体数量及实际位置待核。',
 'w-05':'西区影像可见基础楼西侧相接的低屋面，附楼东边按主楼 OSM 西墙收边。独立基底待地面测绘。',

 'metro-c':'14 号线东南口，位于西大望路东侧。OSM 节点定位主要出入口。2021 年两张街面实拍显示台阶、栏杆和无障碍直梯，直梯位置、建筑尺寸及人行道宽度按画面估算。',
 'm-12':'本处保留卫星影像补绘的建筑轮廓，用途待核。地铁 C 口在北侧，可在地标中定位。',

 '438877647':'2008 年北京奥运会羽毛球、艺术体操场馆。椭圆屋盖长 141 m、宽 105 m。中央穹顶跨度 93 m、矢高 9.3 m，外围幕墙随屋檐起伏。外挑部分的坡度与采光带宽度为近似值。',
 '438877648':'建筑高 15.5 m，单层网壳的长向和短向跨度为 62.272 m、46.520 m。屋顶拱高根据外观估计。',
 '839812059':'改扩建后形成浅色外框和竹简式石材竖向遮阳，南立面竖排中英文馆名，门前台阶通向主轴广场。屋顶有三片采光面和沿东西两侧成对布置的浅色围护，围护高度按实拍估算。',
 '320605372':'从南门可见科学楼的红砖翼楼和明框玻璃幕墙。工程验收记载主体 13 层、局部 15 层、檐高 62.5 m。局部高区的平面范围按外观近似。',
 '442376437':'以沿南立面展开的红色弧形构架和退进式入口为主要特征。',
 '442376594':'西端斜向山墙内有浅色折返楼梯，南立面靠西的实墙上竖排写有中英文楼名。东侧连桥通往理科楼。台阶宽高按照片估算。',
 '442376590':'白色石材上部的中英文楼名位于百叶上方。角部向外悬挑的水平百叶在背光面呈深灰色，向阳边缘和下表面泛红。投出深度与偏角按实拍比例估算。',
 '442376447':'位于逸夫图书馆东北侧。工程招标资料给出五层及建筑高度，屋顶成组采光井沿用本地影像。',
 '543940625':'北门附近。2016 年改造后的北立面设玻璃锥形采光雨篷、两侧砖廊与白色种植网，南立面中段有水平铝格栅。南立面图可辨五层，设计方给出总高 22 米。',
 '567888874':'艺术广场东南侧的校园景观，模型结合校方实景与总平面图呈现水面和环形景观。',
 '543815681':'位于初心广场东侧，模型按校方照片重建浅色门框和通高入口。',
 '1047352414':'位于西大望路西侧。2022 年 12 月街景可核实北侧低翼有两层临街窗和明显屋面落差。模型檐高为估算；北面附房不计入本栋低翼。',
 'south':'连接双龙路和日新广场，进门沿校园主轴可看到科学楼，日新广场中轴立有三根旗杆。',
 '543815680':'位于北田径场西侧，拥有醒目的大跨度蔚蓝色圆弧拱形金属屋面与半圆山墙高窗。',
 '1214956494':'位于游泳馆北侧与北体育场西看台之间，包含 5 排遮雨长棚智能快递柜群与南端人工收发驿站，是平乐园校区核心快递取寄中心。',
 '442376462':'西正门上方有横向窗带，西立面南端四扇圆窗旁是中英文楼名。南北两翼各五层，西侧连接段六层。',
 '442376449':'独立的三层绿顶楼，东立面两门之间是一扇跨二、三层的竖窗。南端每层四列窗。从东侧向西看，中央竖窗以南，上两层可辨至少五列普通窗，北侧可辨四列。上两层的普通窗顶部有独立横向亮窗，主要窗扇在其下。树后和底层遮挡不用于推算完整排布。 北端院内接缝仍待实景核实。',
 '442376435':'两翼之间围绕通高中庭布置浅色回廊。顶层切角围边与中央格网参照局部航片，红色栏板细部参照校方室内实拍。',
 '442376459':'地上共12层。裙房三层按5.4、5、5米，九个客房标准层按3.5米，推算主屋面标高46.9米。L形客房翼位于裙房上方，宾客从南侧进，团队从东侧进。',
 '442376588':'与城建楼、软件楼合称“三面红旗”，以 S 形赤陶红砖立面、白色飘带檐口和生态绿屋顶为特色。',
 '442376586':'“三面红旗”东区楼群之一，采用 S 形平面与生态绿化屋顶。',
 '442376587':'“三面红旗”东区楼群之一，承载计算机与软件工程实验教学。',
 '543815688':'校方 2023 年考点公告点名一教南门。2022 年 12 月考试示意图将一教出入口标在南长边中点以东的区域。图上星号没有门槛坐标，门扇和现今开放情况待核。默认步行路线止于模型接入点。',
 '839812061':'北区影像可见中部浅色四坡围边、深色玻璃采光顶和东侧板阵列。中庭开口按内环建模，围边与玻璃的平面比例按影像近似，起拱高度为估计。',
 '839812063':'位于西大望路西侧的西区核心高层主楼，经高精航拍阴影反演标定为 11 层、约 36 m。',
 '1047352415':'位于西区西南角，南侧实验大厅屋顶设有 5 道锯齿形采光天窗。'
};
notes["442376443"]="6 号楼是南区两栋平行长楼的南排。校档案馆记载该楼 1996 年竣工。校方运动会全景可分别见到 6 号楼近端的浅色山墙及红褐色斜檐；西段和低层树木遮挡较重。航片能独立确认本楼分段屋面，完整立面和实际总层数待核。";
notes["442376453"]="校档案馆列南区 5 号楼于 1996 年竣工。它在南区两栋平行长楼的北排。2023、2025 年校体育部斜照片可分辨东山墙、沿北面上部成组的红褐色斜檐和两翼暗窗，中段开小窗。低层有树木遮挡，总层数、开间和檐高待核。";
notes["442376457"]="2015 年 4 月百度街景从西南和西北两处拍到原青年公寓。西南角首层为弧形分格玻璃门厅，外侧有透明雨篷和弧形台阶；上层阳台沿转角逐层叠置，浅色弧板之间可见水平金属栏，门窗退在阳台后面。西端直墙可辨窄窗。2010 年报道记有六层顶层宿舍，2023、2025 年体育部照片仍能辨认北侧连续暗窗带。18 米为既有估高，阳台深度、雨篷和栏杆尺寸按历史影像估计。";
notes["852324685"]="北田径场东侧两栋宿舍中的短楼。西端入口上方有一整条浅色镂空花格，两侧为暖浅褐色实墙。门扇内凹，门前有薄雨篷、台阶，右侧可辨斜面及扶手。既有航片显示浅绿灰屋面和两处矩形凸起。楼高沿用 18 米估值；花格重复数、门厅和斜面尺寸未经测量，其他立面仍缺对照。 2017 年校学生会材料记载当时住宿空间无阳台。";
notes["852324686"]="14号宿舍原名北研楼。西端正面实拍可读出蓝牌“北研楼 学生公寓”，可见银灰雨篷、宽台阶、玻璃门和门头上方窄窗。街景可辨北面靠西一段红砖成对窗、浅色填板和空调，向东转为浅墙独立窗。北墙中、东段两扇独立小门各有窄平雨篷，中间可见红砖窗带。模型沿用18米估高；门洞位置和尺寸只按影像近似，树挡窗列未实测。北墙东段小门两旁的首层窗可辨菱形网格和突出浅窗台。只更新这两扇相邻窗，其他窗上的网格、遮树后的开窗和东山墙仍未逐一核实。";
notes["1047352421"]="1 号楼早期为五层，后来加盖第六层。校方 2020 年校庆专题的亲历者回忆和本楼 OSM 六层标注相符，2001 年竣工项目表亦列有 1 至 4 号宿舍加层。两段错位的主体和浅绿坡屋面按项目影像建模，楼高仍为估计。";
const locations=new Map(campusBuildings.map(b=>[b.id,b]));
const dorm13WestSource=["百度街景 · 13 号楼西侧朝东 92°","https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%2013%E5%8F%B7%E5%AE%BF%E8%88%8D%E6%A5%BC/@12967683.87,4821365.21,19z#panoid=09002200001504060704408735O&panotype=street&heading=92&pitch=23&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200001504060704408735O"];
locations.get("852324685").references.push(dorm13WestSource);
{const place=locations.get("852324686");place.references=[...(place.references||[]),...[["百度实景 · 西端与北立面，平视","https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%2014%E5%8F%B7%E5%AE%BF%E8%88%8D%E6%A5%BC/@12967689.23,4821320.93,19z#panoid=01002200001404211429178306Z&panotype=street&heading=134&pitch=0&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=01002200001404211429178306Z"],["百度实景 · 同一点仰视西北转角","https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%2014%E5%8F%B7%E5%AE%BF%E8%88%8D%E6%A5%BC/@12967689.23,4821320.93,19z#panoid=01002200001404211429178306Z&panotype=street&heading=134&pitch=27&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=01002200001404211429178306Z"]]];}
{const o=locations.get("442376445");o.references=[...[["8号宿舍西端和南立面全景", "https://map.baidu.com/poi/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6-%E5%AD%A6%E7%94%9F%E5%AE%BF%E8%88%8D8%E5%8F%B7%E6%A5%BC/@12967560.781490851,4820968.2150358,19z#panoid=09002200001504060656321945O&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200001504060656321945O"], ["8号宿舍西端门牌和圆窗", "https://map.baidu.com/poi/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6-%E5%AD%A6%E7%94%9F%E5%AE%BF%E8%88%8D8%E5%8F%B7%E6%A5%BC/@12967560.781490851,4820968.2150358,19z#panoid=09002200001504060656321945O&panotype=street&heading=34&pitch=8&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200001504060656321945O"]],...(o.references||[])];notes["442376445"]="百度全景同点位两向照片核对了 8 号楼西南角：西面上下两圆窗、南面深色玻璃门及金属格构雨篷，浅色悬挑窗带沿南面延伸。本轮仅调整西端与南面西段；宽度为按影像估计，未作实地测量。";}
{const o=locations.get("442376455");o.references=[...[["9号学生公寓西侧蓝门牌与半圆入口", "https://map.baidu.com/poi/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6-9%E5%8F%B7%E5%AD%A6%E7%94%9F%E5%85%AC%E5%AF%93/@12967404.281490851,4820928.2150358,19z?uid=cab37bd8f30b161c0ab93aff&ugc_type=3&ugc_ver=1&device_ratio=1&compat=1&en_uid=cab37bd8f30b161c0ab93aff&pcevaname=pc4.1&querytype=detailConInfo&da_src=shareurl"], ["9号学生公寓西侧入口与高处窗格", "https://map.baidu.com/poi/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6-9%E5%8F%B7%E5%AD%A6%E7%94%9F%E5%85%AC%E5%AF%93/@12967404.281490851,4820928.2150358,19z#panoid=09002200001504060655036515O&panotype=street&heading=70&pitch=33&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200001504060655036515O"]],...(o.references||[])];notes["442376455"]="2015 年 4 月百度街景与带 9 号门牌的地点相册核对了西侧：两道浅色弧形挑檐、分格玻璃、立柱和弧形台阶。本轮保留 L 形主楼平面和原模型估高；圆弧尺寸和其他面的细节未经测量。";}
{const o=locations.get('1047352414');o.alias+=' 机电楼 西区机电楼 西大望路 东立面';o.references=[...[["百度地图 · 机电楼北侧临街远照（2022-12）", "https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%20%E8%A5%BF%E6%A0%A1%E5%8C%BA%20%E6%9C%BA%E7%94%B5%E6%A5%BC/@12966910.56,4821409.41,19z#panoid=0900220012221228114241625AM&panotype=street&heading=-74&pitch=3&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=0900220012221228114241625AM"], ["百度地图 · 可辨临街南端竖窗的机位（2022-12）", "https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%20%E8%A5%BF%E6%A0%A1%E5%8C%BA%20%E6%9C%BA%E7%94%B5%E6%A5%BC/@12966910.56,4821409.41,19z#panoid=0900220012221228114242672AM&panotype=street&heading=-74&pitch=3&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=0900220012221228114242672AM"], ["北京工业大学研究生招生网 · 平乐园校区总平面图", "https://yanzhao.bjut.edu.cn/info/1021/1178.htm"]],...(o.references||[])];notes[o.id]="校方总平面图与西大望路 2022 年 12 月街景互证：临街长翼高段上部有连续窗列、出挑窗沿、浅色窗间竖柱，靠南端有三列窄竖窗。本轮只校正可辨的上段外观；首层、北侧低翼、其他朝向和准确尺度仍待核，主体轮廓与模型估高不变。";}
const artPrecinctPlace=locations.get('442376590');
artPrecinctPlace.alias+=' 二层活动平台 艺术工作室 合院';
artPrecinctPlace.references=[...(artPrecinctPlace.references||[]),['中国建筑设计院 · 平台层平面 14042','https://10atelier.cadg.com.cn/uploads/img/201810/12/1539333763_nRqY0r_634x312.jpg'],['中国建筑设计院 · 组团轴测 14031','https://10atelier.cadg.com.cn/uploads/img/201810/12/1539333774_81L1iY_634x312.jpg']];
notes['442376590']+=' 艺术楼以北，三处深色合院工作室建于首层实验用房上的公共平台，南广场沿艺术楼西侧的大台阶可登台。设计方另记载整个东区组团有四处地下庭院，其边界和深度待核。';

for(const id of ['442376590','442376594']){
 const b=locations.get(id);
 b.references=[...(b.references||[]),['中国建筑设计院 · 东区教学组团','https://10atelier.cadg.com.cn/cn/project/detail/117/']];
}
const warmupHall=locations.get('438877648');
warmupHall.levels=1;warmupHall.levelBasis='工程验收';

locations.set(DATA.metroC.id,DATA.metroC);
for(const g of DATA.gates)locations.set(g.id,{...g,point:g.p,h:4,zone:'gate',alias:g.id==='south'?'校门 正门 南大门':''});
const eastStreetPlace=locations.get('east');
locations.get('1318101659').alias+=' 留学生公寓';
eastStreetPlace.alias+=' 校本部东门 北工大路 竖向校名碑';eastStreetPlace.h=5.35;
eastStreetPlace.references=[['百度地图 · 主校区东门道路侧','https://map.baidu.com/#panoid=01002200001404211221473816Z&panotype=street&heading=248'],['百度地图 · 校名石柱与门岗','https://map.baidu.com/#panoid=01002200001404211221299356Z&panotype=street&heading=248']];
notes.east='从东门外向西看，竖向灰石校名碑在左，低矮平顶门岗在右，中央车道上方敞开。历史街景用于判断方位与形态，本模型尺寸为估值。';
const westClockPlace=locations.get('west');
westClockPlace.h=8.93;
westClockPlace.alias+=' 校本部西门 钟楼';
westClockPlace.references=[["百度地图 · 2022 年 12 月西门街景","https://map.baidu.com/search/北京工业大学平乐园校区%20西门/@12967009.9,4821327,19z#panoid=0900220012221228111833311AM&panotype=street&heading=100&pitch=0&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=0900220012221228111833311AM"],["百度地图 · 2019 年 2 月西门街景","https://map.baidu.com/search/北京工业大学平乐园校区%20西门/@12967009.9,4821327,19z#panoid=09002200121902170917210568D&panotype=street&heading=100&pitch=1&l=19&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200121902170917210568D"]];
notes.west='从街侧朝东看，浅色题名墙和独立步行开口在左，单座石色钟楼在右，西面和北面各有一个钟盘。两翼是石墙，街边是分段低栏，主开口上方露天。模型以 2019 年 2 月、2022 年 12 月街景为依据，钟楼约 9 米、墙段长度与开口宽度均为比例估值，指针为静态示意。';

westClockPlace.references.push(['北京市政府 · 2024年西大望路大修范围','https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202411/t20241108_3936641.html']);
notes.west+=' 西大望路在2024年大修，公开报道未给出这一段改造后的路缘、隔离栏和过街口尺寸。';
for(const id of Object.keys(mealLockerSites)){
 const place=locations.get(id);
 place.alias+=' '+place.name+'外卖柜 外卖取餐柜 取餐点';
 place.references=[...(place.references||[]),['学生记录 · 校门外卖柜','https://colleges.chat/universities/bei-jing-gong-ye-da-xue/']];
 notes[id]=(notes[id]||'')+(id==='west'?' 学生记录提到西门取餐柜，柜体在模型中的位置、朝向、样式和格数均为示意，不能用来找柜。':' 学生记录提到校门附近取餐，未逐门核实柜体。这里的取餐柜仅作示意。');
}
for(const f of DATA.fields.filter(f=>f.type==='track'))locations.set(f.id,{...f,point:avg(f.poly),h:0,zone:'sport',alias:f.name.replace('体育场','操场')+' '+f.name.replace('体育场','田径场')});
const southTrackPlace=[...locations.values()].find(p=>p.zone==='sport'&&p.name==='南体育场');
if(southTrackPlace){
 southTrackPlace.references=[['体育部 · 南田径场现场照片','https://tyb.bjut.edu.cn/info/1042/1687.htm'],['招生办 · 操场雪景','https://admissions.bjut.edu.cn/xysh/bgdyx/xydt.htm']];
}
for(const [id,terms] of [['442375386','南足球场 足球门 球网 观众席 主席台 顶棚 跳远 沙坑 沙池'],['442375385','北足球场 足球门 球网 训练球门 观众席 看台']]){
 const place=locations.get(id);if(place)place.alias+=' '+terms;
}
notes['m-08']='影像中的长方形轮廓对应中央白色膜顶。连续五峰顶棚覆盖中央蓝座和主席台，两翼为露天阶梯。屋盖、看台和主席台尺寸按实拍比例估算。';
notes['m-09']='2025 年北操场近照可见平直蓝檐、棚端下的外露三角格构和露天红褐阶梯上的浅色梯道；2026 年活动照可辨中央罩棚与两翼。格构仅作外观示意，跨度、柱距、分段、阶梯级数及下方房间均未实测。';
notes['442375386']='田径跑道围绕独立足球场；西看台与直道之间设跳远沙坑。东侧场边实拍可辨绿网、横杆和后方树列。网高、树位与开口未经测量，场内、场外两个机位可对看。';
locations.get('m-08').references=[['校体育部 · 完整看台与足球场','https://tyb.bjut.edu.cn/info/1042/1412.htm'],['第50届运动会 · 主席台','https://peking.bjd.com.cn/content/s69e9704be4b0687a289474df.html']];
locations.get('m-09').references=[['建工学院北操场实景 · 左上图的棚端与露天梯道','https://cace.bjut.edu.cn/__local/1/DE/FF/C44F7A799A047FDFDFC86B509C1_AD6C2FB5_20C1B0.png'],['校方活动照片 · 蓝边罩棚与露天阶梯','https://sic.bjut.edu.cn/info/1074/1705.htm'],['学校档案馆 · 体育场看台记录','https://archives.bjut.edu.cn/info/1040/1055.htm']];
locations.set('567888874',{id:'567888874',name:'月亮湖',point:avg(DATA.water),h:.4,zone:'landscape',alias:'月亮 圆湖'});
const featured=DATA.landmarks.map(id=>id==='442376389'?'442375386':id);
featured.splice(9,0,'442375385');
featured.push('metro-c');
const defaultOrbit={focus:V(-37,0,-8),theta:.43,phi:.687,r:1030};
let mode='orbit',tab='landmark',selectId=null,flySpot=V(-192,56,347),moveVelocity=V(),yaw=0,pitch=0,travel=null;
let orbit={focus:defaultOrbit.focus.clone(),theta:defaultOrbit.theta,phi:defaultOrbit.phi,r:defaultOrbit.r};
let controlsEnabled=false,toastTimeout=0,isTouch=matchMedia('(pointer:coarse)').matches;
let invertLook=false,headingUp=false,tourActive=false;
try{invertLook=localStorage.getItem('invertLook')==='1';headingUp=localStorage.getItem('headingUp')==='1';}catch{}
let last=performance.now(),elapsed=0,flash=0,lastMap=0;
const pointer={down:false,moved:false,x:0,y:0,lastX:0,lastY:0,button:0,touch:false,id:-1}, keys=new Set();
const touchKeys=new Map();
function movementKey(code){
 if(keys.has(code))return true;
 for(const key of touchKeys.values())if(key===code)return true;
 return false;
}
function resetMovement(){
 keys.clear();touchKeys.clear();moveVelocity.set(0,0,0);
 pointer.down=false;cinemaTour.dragging=false;
}
const modeNames={orbit:'鸟瞰',walk:'步行',fly:'飞行'};
const modeHints={
 orbit:'<kbd>拖动</kbd>旋转 <kbd>右键</kbd>平移 <kbd>滚轮</kbd>缩放',
 walk:'<kbd>W A S D</kbd>移动 <kbd>⇧</kbd>加速 <kbd>Esc</kbd>释放鼠标',
 fly:'<kbd>W A S D</kbd>移动 <kbd>Space / C</kbd>升降 <kbd>⇧</kbd>加速'
};
const timeNames={day:'晴天',gold:'日落',night:'夜景',rain:'雨后'};
function placeType(o){
 if(o.positionOnly)return '候选位置';
 if(o.zone==='transit')return '轨道交通';
 if(o.zone==='gate')return '校门';
 if(o.zone==='sport')return '运动场地';
 if(o.zone==='landscape')return '景观';
 return o.zone==='west'?'西区':'校本部';
}
function showToast(s,ms=2100){
 const el=$('toast');clearTimeout(toastTimeout);el.hidden=false;el.textContent=s;toastTimeout=setTimeout(()=>el.hidden=true,ms);
}
let atlasCategory='all';
function placeCategory(o){
 const {name='',profile='',zone}=o;
 if(zone==='gate'||/附房|附楼|附属|辅助用房|校医院|礼堂|综合服务|浴室|交通|文印|岗亭|警卫室|校门|设备用房/.test(name))return 'service';
 if(profile==='dorm'||/宿舍|公寓/.test(name))return 'dorm';
 if(/^(dining|hotel)$/.test(profile)||/食堂|餐厅|美食园|建国饭店/.test(name))return 'dining';
 if(zone==='sport'||/^(arena|pool|indoor|stand)$/.test(profile)||/体育馆|游泳馆|体育场|健身馆|看台/.test(name))return 'sport';
 if(/教学楼|艺术楼|经管楼|人文楼|信息楼|基础楼|图书馆/.test(name))return 'teach';
 if(/^(science|research|curve)$/.test(profile)||/科学楼|理科楼|生命楼|环能楼|材料楼|数理楼|实训楼|城建楼|软件楼|能源|暖通|水环境|机电|建工西楼|智研|地震|绿色建筑|知新园|北研|金工|实验/.test(name))return 'research';
 if(/^(art|info|humanities|library|four)$/.test(profile))return 'teach';
 return 'service';
}
function renderPlaces(){
 const q=$('search').value.toLowerCase().replace(/\s/g,'');
 const buildings=tab==='buildings',filtered=buildings&&!q&&atlasCategory!=='all';
 const filter=$('cat-filter');
 filter.hidden=!buildings||Boolean(q);
 for(const button of filter.querySelectorAll('button')){
  button.setAttribute('aria-pressed',String(button.dataset.category===atlasCategory));
 }
 let items=q?[...locations.values()]:
  buildings?campusBuildings.slice().sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true})):featured.map(id=>locations.get(id)).filter(Boolean);
 if(filtered)items=items.filter(o=>placeCategory(o)===atlasCategory);
 if(q){
  const dormNumber=q.match(/^(?:学生)?(?:宿舍|公寓)?(\d{1,2})号(?:学生)?(?:宿舍楼?|公寓楼?|楼)?$/);
  items=items.filter(o=>dormNumber&&o.zone==='main'&&o.profile==='dorm'
   ? (o.name.match(/\d+/g)||[]).includes(dormNumber[1])
   : (o.name+(o.alias||'')).toLowerCase().replace(/\s/g,'').includes(q));
 }
 const root=$('places');
 root.replaceChildren();
 if(!items.length){const p=document.createElement('p');p.style.fontSize='13px';p.textContent='没有找到匹配的地点';root.append(p);}
 for(const o of items){
  const bt=document.createElement('button'),tx=document.createElement('strong'),s=document.createElement('span'),loc=document.createElement('span');
  bt.className='place';bt.setAttribute('aria-current',String(selectId===o.id));tx.textContent=o.name;s.textContent=placeType(o);loc.className='loc';loc.textContent='定位';
  bt.append(tx,s,loc);bt.addEventListener('click',()=>choose(o.id,true));root.append(bt);
 }
 $('catalog-count').textContent=q||filtered?'匹配 '+items.length+' 处':items.length+(buildings?' 处楼宇模型':' 处地标');
}
function modeControl(value,reset=false){
 if(!controlsEnabled)return;
 if(cinemaTour.active)stopCinemaTour({keepCamera:true,skipOrbitSync:value!=='orbit'});
 if(mode===value&&!reset){if(value!=='orbit'&&!isTouch)showToast('点击场景以锁定鼠标查看方向');return;}
 const old=mode;mode=value;travel=null;resetMovement();
 for(const k of Object.keys(modeNames))$(k).setAttribute('aria-pressed',String(k===mode));
 $('mode-hint').innerHTML='<i class="dot"></i>'+modeNames[mode];$('control-hint').innerHTML=modeHints[mode];
 $('touch-controls').classList.toggle('flying',mode==='fly');
 $('touch-controls').hidden=mode==='orbit';$('cross').hidden=mode==='orbit';
 if(mode==='orbit'){
  if(document.pointerLockElement)document.exitPointerLock();
  if(old!=='orbit'||reset)resetOrbit();
 }else if(mode==='walk'){
  const g=locations.get('south');const p=selectId&&!reset?locations.get(selectId):g;
  goPerson(p,true);
  if(old==='orbit'&&!isTouch)showToast('点击场景锁定鼠标 · WASD 移动');
 }else{
  if(old==='walk'&&!reset)flySpot.copy(camera.position).add(V(0,26,0));
  else if(old==='orbit'&&!reset){
   flySpot.copy(camera.position);const dir=V();camera.getWorldDirection(dir);yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(dir.y);
  }else{flySpot.set(-175,115,342);yaw=.12;pitch=-.34;}
  clampFly();
  if(selectId&&!reset)goPerson(locations.get(selectId),true);
  if(old==='orbit'&&!isTouch)showToast('空格上升 · C 下降 · Shift 加速');
 }
}
function resetOrbit(){orbit={focus:defaultOrbit.focus.clone(),theta:defaultOrbit.theta,phi:defaultOrbit.phi,r:defaultOrbit.r};travel=null;}
function buildingMeta(o){
 if(o.positionOnly)return '地图候选位置 · 建筑边界、用途与高度待核';
 if(o.id==='1047336482')return '地图位置 · 建筑高度与入口待核';
 const parts=[];
 if(o.southWingLevels)parts.push("跑道侧速写判读 "+o.southWingLevels+" 层，北翼层数待核");
 if(o.polygon&&o.h>0){
  const basis=o.heightKind==='documented'?o.heightBasis:'模型估高';
  parts.push(basis+' '+Number(o.h.toFixed(2))+' m');
 }
 if(o.levels){
  const basis=o.levelBasis||(o.osmLevels===o.levels?'OSM 标注':'模型层数');
  parts.push(basis+' '+o.levels+' 层');
 }
 if(o.localLevels)parts.push('局部 '+o.localLevels+' 层');
 if(o.osmLevels&&o.osmLevels!==o.levels)parts.push('OSM 标注 '+o.osmLevels+' 层，待核');
 if(o.roofSpan)parts.push('结构跨度 '+o.roofSpan+' m');
 if(o.src==='imagery')parts.push('平面参考卫星影像');
 return parts.join(' · ');
}
const baiduBuildingPlaces={"320605372":["https://map.baidu.com/@12967318.43,4820691.65,19z",true],"438877647":["https://map.baidu.com/@12967796.45,4820623.20,19z",true],"438877648":["https://map.baidu.com/@12967885.19,4820679.97,19z",false],"442376433":["https://map.baidu.com/@12967427.99,4820992.69,19z",true],"442376435":["https://map.baidu.com/@12967161.83,4820743.13,19z",true],"442376437":["https://map.baidu.com/@12967510.74,4820572.29,19z",true],"442376439":["https://map.baidu.com/@12967550.68,4820997.90,19z",false],"442376441":["https://map.baidu.com/@12967539.85,4820812.18,19z",true],"442376443":["https://map.baidu.com/@12967482.04,4820703.15,19z",true],"442376445":["https://map.baidu.com/@12967561.04,4820938.05,19z",true],"442376447":["https://map.baidu.com/@12967510.13,4821052.33,19z",true],"442376449":["https://map.baidu.com/@12967230.11,4820959.76,19z",false],"442376451":["https://map.baidu.com/@12967477.36,4820968.24,19z",false],"442376453":["https://map.baidu.com/@12967484.07,4820757.92,19z",true],"442376455":["https://map.baidu.com/@12967426.61,4820904.18,19z",false],"442376457":["https://map.baidu.com/@12967561.24,4820880.98,19z",true],"442376459":["https://map.baidu.com/@12967165.23,4820590.00,19z",true],"442376462":["https://map.baidu.com/@12967187.35,4820958.70,19z",false],"442376464":["https://map.baidu.com/@12967450.22,4820842.22,19z",false],"442376586":["https://map.baidu.com/@12968047.05,4820732.17,19z",true],"442376587":["https://map.baidu.com/@12968128.55,4820792.76,19z",true],"442376588":["https://map.baidu.com/@12968027.86,4820677.26,19z",true],"442376589":["https://map.baidu.com/@12968040.69,4821067.43,19z",true],"442376590":["https://map.baidu.com/@12967912.05,4820943.90,19z",false],"442376591":["https://map.baidu.com/@12968048.19,4820915.55,19z",true],"442376592":["https://map.baidu.com/@12968052.74,4820987.09,19z",false],"442376593":["https://map.baidu.com/@12968149.88,4820942.04,19z",false],"442376594":["https://map.baidu.com/@12967852.55,4821034.99,19z",true],"442376595":["https://map.baidu.com/@12968158.61,4820894.55,19z",false],"442376596":["https://map.baidu.com/@12968155.93,4821047.23,19z",false],"543815679":["https://map.baidu.com/@12967414.30,4821407.19,19z",false],"543815680":["https://map.baidu.com/@12967549.92,4821249.71,19z",true],"543815681":["https://map.baidu.com/@12967466.32,4821329.84,19z",true],"543815682":["https://map.baidu.com/@12967511.85,4821333.60,19z",false],"543815688":["https://map.baidu.com/@12967265.90,4821394.75,19z",true],"543815689":["https://map.baidu.com/@12967180.98,4821325.17,19z",true],"543815690":["https://map.baidu.com/@12967225.96,4821233.14,19z",false],"543815691":["https://map.baidu.com/@12967405.65,4821233.73,19z",true],"543940615":["https://map.baidu.com/@12967638.93,4821444.30,19z",false],"543940618":["https://map.baidu.com/@12967507.61,4821580.97,19z",false],"543940619":["https://map.baidu.com/@12967511.00,4821522.00,19z",true],"543940621":["https://map.baidu.com/@12967660.88,4821511.20,19z",false],"543940625":["https://map.baidu.com/@12967601.53,4821582.73,19z",true],"839812059":["https://map.baidu.com/@12967334.58,4820971.84,19z",true],"839812060":["https://map.baidu.com/@12967236.07,4821536.50,19z",false],"839812061":["https://map.baidu.com/@12967390.68,4821556.29,19z",false],"839812063":["https://map.baidu.com/@12966983.90,4821331.59,19z",false],"852324685":["https://map.baidu.com/@12967783.37,4821365.21,19z",true],"852324686":["https://map.baidu.com/@12967788.73,4821320.93,19z",true],"1047336481":["https://map.baidu.com/@12967590.92,4821506.39,19z",false],"1047336482":["https://map.baidu.com/@12967637.50,4820882.37,19z",false],"1047352408":["https://map.baidu.com/@12967853.28,4821190.16,19z",true],"1047352410":["https://map.baidu.com/@12967812.12,4821268.50,19z",false],"1047352411":["https://map.baidu.com/@12967837.31,4821222.63,19z",false],"1047352412":["https://map.baidu.com/@12967780.17,4821401.82,19z",false],"1047352413":["https://map.baidu.com/@12966899.04,4821285.35,19z",false],"1047352414":["https://map.baidu.com/@12966995.55,4821415.01,19z",false],"1047352415":["https://map.baidu.com/@12966977.21,4821229.73,19z",false],"1047352421":["https://map.baidu.com/@12967248.16,4821589.98,19z",true],"1051762778":["https://map.baidu.com/@12967490.57,4821459.56,19z",false],"1051762780":["https://map.baidu.com/@12967125.31,4821555.25,19z",true],"1051762781":["https://map.baidu.com/@12967370.84,4821456.66,19z",false],"1214956493":["https://map.baidu.com/@12967246.80,4821009.44,19z",false],"1214956494":["https://map.baidu.com/@12967559.10,4821352.03,19z",false],"1318101654":["https://map.baidu.com/@12966893.94,4821543.77,19z",false],"1318101655":["https://map.baidu.com/@12966893.94,4821596.74,19z",false],"1318101656":["https://map.baidu.com/@12966898.82,4821491.99,19z",false],"1318101657":["https://map.baidu.com/@12966898.24,4821441.97,19z",false],"1318101658":["https://map.baidu.com/@12966893.31,4821389.16,19z",false],"1318101659":["https://map.baidu.com/@12966989.50,4821573.48,19z",false],"w-05":["https://map.baidu.com/@12966960.97,4821345.41,19z",false],"m-04":["https://map.baidu.com/@12967514.04,4821613.78,19z",false],"m-15":["https://map.baidu.com/@12967531.30,4821619.11,19z",false],"w-01":["https://map.baidu.com/@12966978.99,4821498.25,19z",false],"w-02":["https://map.baidu.com/@12967010.79,4821516.02,19z",false],"w-03":["https://map.baidu.com/@12966879.07,4821211.50,19z",false],"m-01":["https://map.baidu.com/@12967668.46,4821595.64,19z",false],"m-02":["https://map.baidu.com/@12967660.29,4821563.42,19z",false],"m-03":["https://map.baidu.com/@12967592.16,4821549.20,19z",false],"m-05":["https://map.baidu.com/@12967122.52,4821460.33,19z",false],"m-07":["https://map.baidu.com/@12967497.69,4821206.76,19z",false],"m-08":["https://map.baidu.com/@12967639.39,4820956.74,19z",false],"m-09":["https://map.baidu.com/@12967593.06,4821306.29,19z",false],"m-10":["https://map.baidu.com/@12967232.43,4821098.93,19z",false],"m-12":["https://map.baidu.com/@12967114.34,4820968.59,19z",false],"m-13":["https://map.baidu.com/@12967633.69,4820675.98,19z",false],"m-16":["https://map.baidu.com/@12968012.74,4820539.65,19z",false]};
function choose(id,go=false){
 const o=locations.get(id);if(!o)return;
 selectId=id;const detail=notes[id]||[placeType(o),o.src==='imagery'?'卫星轮廓补绘':o.zone==='main'||o.zone==='west'?'校园建筑':''].filter(Boolean).join(' · ');
 $('target-name').textContent=o.name;$('target-detail').textContent=detail;
  $('target-meta').textContent=buildingMeta(o);
  const sourceBox=$('target-sources');
  sourceBox.replaceChildren();
  const references=[...(o.references||[])];
  if(o.id==='543815688')references.unshift(['2022 年 12 月校方示意图（黄绿色星号）：历史考试入口范围','https://yanzhao.bjut.edu.cn/info/1019/5907.htm'],['2023 年 5 月校方考点公告：一教南门','https://yanzhao.bjut.edu.cn/info/1019/6498.htm']);
  if(o.id==='543815681')references.unshift(['初心广场 · 草坪与礼堂石材前庭（百度卫星）','https://map.baidu.com/@12967466.32,4821329.84,19z/maptype%3DB_SATELLITE_MAP']);
  if(o.id==='543815681')references.unshift(['礼堂广场轴线实景 · 下层门厅外侧开敞','https://www.sohu.com/a/582027144_121118946']);
  if(o.id==='m-08')references.unshift(['2015年春华路实景 · 看台南翼外梯与平台（尺寸为模型估计）','https://map.baidu.com/search/%E5%8C%97%E4%BA%AC%E5%B7%A5%E4%B8%9A%E5%A4%A7%E5%AD%A6%20%E5%8D%97%E7%94%B0%E5%BE%84%E5%9C%BA/@12967622.32,4820783.68,19z#panoid=09002200001504060648221015O&panotype=street&heading=113&pitch=6&l=13&tn=B_NORMAL_MAP&sc=0&newmap=1&shareurl=1&pid=09002200001504060648221015O']);
  if(o.id==='1047336482')references.unshift(['校方南田径场实景：看台两翼与场边建筑','https://english.bjut.edu.cn/info/1067/2142.htm'],['校方招生简章：南翼露天阶梯（PDF 第3页）','https://isa.bjut.edu.cn/__local/B/6B/58/9A2B30857EA22626057F61CE2A2_2C41D565_1177110.pdf#page=3']);
  if(o.id==='1047352414')references.unshift(['机电楼实拍与 D1 / D2 同机位对照','docs/compare/机电楼临街实景对照.html#mechanicalstreet']);
  if(o.id==='1047352414')references.unshift(['临街天桥 · 南梯与北向坡道对照','docs/compare/西大望路天桥实景对照.html#bridgewestnorth']);
  if(o.id==='1047352414')references.unshift(['机电楼北低翼 · 街景与同机位对照','docs/compare/机电楼北低翼实景对照.html#mechanicallow']);
  if(o.id==='1318101659')references.unshift(['留学生公寓 · 临街与内院实景对照','docs/compare/留学生公寓实景对照.html#internationalfront']);
  const dormEvidenceView={'442376445':'d8entry','442376455':'d9west'}[o.id];
  if(dormEvidenceView)references.unshift(['实拍与 C1 / D1 同机位对照','docs/compare/宿舍西端实景对照.html#'+dormEvidenceView]);
  const fieldView={'m-08':'stand-front','442376449':'east-front'}[o.id];
  if(fieldView)references.unshift(['南看台与信息楼 · 实拍及模型对照','docs/compare/南看台与信息楼实景对照.html#'+fieldView]);
  const revisionView={'442376457':'d12sw','852324686':'d14nw','west':'west'}[o.id];
  if(revisionView)references.unshift(['本轮实景与新旧模型对照','docs/compare/三处实景改模对照.html#'+revisionView]);
  if(o.polygon && (o.zone==='main'||o.zone==='west')){
   const place=baiduBuildingPlaces[o.id];
   references.unshift(['逐栋核对 · 平面与立面依据','docs/compare/建筑逐栋核对.html#'+encodeURIComponent(o.id)]);
   if(place)references.splice(1,0,[place[1]?'百度地图 · 本栋地点':'百度地图 · 楼栋周边',place[0]]);
  }
  if(o.osmWay)references.push(['OSM 平面轮廓','https://www.openstreetmap.org/way/'+o.osmWay]);
  for(const [label,url] of references){
   const link=document.createElement('a');
   link.textContent=label;link.href=url;link.target='_blank';link.rel='noopener';
   sourceBox.append(link);
  }
  sourceBox.hidden=!sourceBox.childElementCount;
 const shots=$('target-shots');shots.replaceChildren();
 const south=['442375386','m-08'].includes(id),north=['442375385','m-09'].includes(id);
 const views=south?[['southfootball','球门后'],['fieldstands','看台全景'],['podium','主席台'],['sandpit','跳远沙坑'],['trackfence','场边围网']]:north?[['northfootball','球门后'],['northstands','北看台']]:id==='543940615'?[['dormcourts','三个天井'],['dormfacade','跑道侧立面']]:[];
 if(id==='543815688')views.push(['teaching1-south-range','南立面 · 对照历史考点图']);
 if(id==='442376590')views.push(['artdeck','二层平台与工作室']);
 if(id==='442376445')views.push(['d8entry','西南角：圆窗与格构雨篷']);
 if(id==='442376455')views.push(['d9west','西侧：玻璃门厅与弧形台阶']);
 if(id==='1318101659')views.push(['internationalfront','临街：北塔、门厅与柱廊'],['internationalcourtyard','俯看：开敞内院']);
 if(id==='1047352414')views.push(['mechanicallow','北低翼：两层屋面'],['mechanicaljoin','道路侧：高低翼交接'],['mechanicalstreet','道路侧：机电楼东立面'],['mechanicalupper','上层：灰柱、窗沿与竖窗'],['bridgewestnorth','天桥：西侧北向坡道'],['bridgenorthlanding','天桥：北侧坡底'],['bridgewalkstart','步行：从坡底出发']);
 if(id==='east')views.push(['eaststreet','道路侧：校名碑与岗亭']);
 if(south)views.push(['trackfencereverse','东网：场外回看'],['southbathcontext','南翼露天阶梯']);
 if(id==='1047336482')views.push(['southbathcontext','南翼周边：浴室门址待核']);
 if(id==='west')views.push(['westclock','钟楼与题名墙'],['weststreetnorth','西门外：朝北看天桥'],['meallocker','取餐柜示意']);
 for(const [key,label] of views){
  if(!cameraPresets.has(key))continue;
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.addEventListener('click',()=>useCamera(key));shots.append(button);
 }
 shots.hidden=!shots.childElementCount;
 $('target').hidden=false;
 syncRouteStartButton();
 renderPlaces();
 if(go)moveTo(o);
}
function clearTarget(){selectId=null;$('target').hidden=true;renderPlaces();}
function blocked(x,z,pad=.41){
 if(x<-574||x>700||z<-514||z>470)return true;
 if(DATA.water.length&&ringContains(x,z,DATA.water))return true;
 if(landscapeBlockers.some(p=>intersectRect(p.bounds,x,z,.21)&&ringContains(x,z,p.points)))return true;
 for(const o of obstacles){
  if(!intersectRect(o.bb,x,z,pad))continue;
  if(inPoly(x,z,o.polygon))return true;
  if(pad&&o.polygon[0].some((a,i)=>segmentDistance(x,z,a,o.polygon[0][(i+1)%o.polygon[0].length])<pad))return true;
 }
 return false;
}
function getWalkSpawn(o){
 if(o.id==='metro-c')return [-380.35,DATA.metroC.point[1]];
 if(o.id==='south')return [o.point[0]+3.5,o.point[1]+17.5];
 if(o.id==='442376437')return [-136,408];
 const [x,z]=o.point;
 const angles=[Math.PI/2,Math.PI/5,Math.PI*.83,0,Math.PI,-Math.PI/2,Math.PI*1.37,-Math.PI/5];
 let valid=null,best=-Infinity;
 for(const a of angles){
  let r=o.bb?7:16,tx=x+Math.cos(a)*r,tz=z+Math.sin(a)*r;
  while(r<116&&blocked(tx,tz,2.1)){r+=2.3;tx=x+Math.cos(a)*r;tz=z+Math.sin(a)*r;}
  if(blocked(tx,tz,1.4))continue;
  const sc=(a===Math.PI/2?4:0)-r*.07;
  if(sc>best){best=sc;valid=[tx,tz];}
 }
 return valid||[x,z+12];
}
let navGraph=null,routeStart=null,activeRoute=null;
const routeGroup=new T.Group();
routeGroup.name='校园步行路线';
world.add(routeGroup);
const routeRibbon=new T.MeshStandardMaterial({color:'#1fe0a0',emissive:'#1fe0a0',emissiveIntensity:.85,roughness:.8,side:T.DoubleSide});
const routeRing=new T.MeshBasicMaterial({color:'#1fe0a0',side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false});
const routeBeacon=new T.MeshBasicMaterial({color:'#1fe0a0',transparent:true,opacity:.36,depthWrite:false});
const routeRingGeometry=new T.RingGeometry(2.1,3,36).rotateX(-Math.PI/2);
const routeBeaconGeometry=new T.CylinderGeometry(.42,.84,8,16);

const navBounds=[-585,-470,470,430];
// Keep surface roads on their own side of the Xidawang Road carriageway.
const navShore=x=>x<=-427?-1:x>=-397?1:0;
const navDistance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const navPoint=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const navMergeRadius=3.5;

function clipNavSegment(a,b,bounds){
 let from=0,to=1;
 for(let axis=0;axis<2;axis++){
  const delta=b[axis]-a[axis],low=bounds[axis],high=bounds[axis+2];
  if(Math.abs(delta)<1e-8){
   if(a[axis]<low||a[axis]>high)return null;
   continue;
  }
  const enter=(low-a[axis])/delta,exit=(high-a[axis])/delta;
  from=Math.max(from,Math.min(enter,exit));to=Math.min(to,Math.max(enter,exit));
 }
 return to-from>1e-8?[navPoint(a,b,from),navPoint(a,b,to)]:null;
}
function navConnectorClear(a,b){
 if(navShore(a[0])*navShore(b[0])===-1)return false;
 const samples=Math.ceil(navDistance(a,b)/1.5);
 for(let i=0;i<=samples;i++){
  if(blocked(...navPoint(a,b,i/Math.max(1,samples))))return false;
 }
 return true;
}
function buildNavGraph(){
 const segments=[];
 const [west,north,east,south]=navBounds;
 const sides=[[west,north,-427,south],[-397,north,east,south]];
 const footTypes=new Set(['footway','path','steps','service','pedestrian','cycleway','living_street']);
 for(const road of DATA.roads){
  // The east gate approach shares a mapped segment of Daliushu Road with the boundary services.
  const eastGateRoad=road.name==='大柳树路'&&!road.bridge;
  if(!road.camp&&!footTypes.has(road.type)&&!eastGateRoad)continue;
  // These stairs and decks are represented by the explicit scene geometry below.
  if((road.type==='steps'||road.bridge)&&road.p.some(([x,z])=>x>=-437&&x<=-383&&campusFootbridges.some(bridgeZ=>Math.abs(z-bridgeZ)<2)))continue;
  if(road.bridge&&!road.camp)continue;
  for(let i=1;i<road.p.length;i++){
   const a=road.p[i-1],b=road.p[i];
   if(eastGateRoad&&![a,b].every(([x,z])=>x>=171&&x<=205&&z>=-294&&z<=-253))continue;
   for(const bounds of sides){
    const clipped=clipNavSegment(a,b,bounds);
    if(!clipped||navDistance(...clipped)<.02)continue;
    const [from,to]=clipped;
    const size=navDistance(from,to),steps=Math.ceil(size/12);
    segments.push({
     a:from,b:to,times:Array.from({length:steps+1},(_,j)=>j/steps),
     x0:Math.min(from[0],to[0]),x1:Math.max(from[0],to[0]),
     z0:Math.min(from[1],to[1]),z1:Math.max(from[1],to[1])
    });
   }
  }
 }
 // Split at actual crossings and near T-junctions, including intersections between road vertices.
 const project=(point,segment)=>{
  const {a,b}=segment,dx=b[0]-a[0],dz=b[1]-a[1];
  const t=((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(dx*dx+dz*dz);
  if(t>0&&t<1&&navDistance(point,navPoint(a,b,t))<navMergeRadius)segment.times.push(t);
 };
 for(let i=0;i<segments.length;i++){
  const a=segments[i],ax=a.b[0]-a.a[0],az=a.b[1]-a.a[1];
  for(let j=0;j<i;j++){
   const b=segments[j];
   if(a.x0>b.x1+navMergeRadius||a.x1<b.x0-navMergeRadius||a.z0>b.z1+navMergeRadius||a.z1<b.z0-navMergeRadius)continue;
   const bx=b.b[0]-b.a[0],bz=b.b[1]-b.a[1],dx=b.a[0]-a.a[0],dz=b.a[1]-a.a[1];
   const det=ax*bz-az*bx;
   if(Math.abs(det)>1e-8){
    const t=(dx*bz-dz*bx)/det,u=(dx*az-dz*ax)/det;
    if(t>=0&&t<=1&&u>=0&&u<=1){a.times.push(t);b.times.push(u);}
   }
   project(a.a,b);project(a.b,b);project(b.a,a);project(b.b,a);
  }
 }
 const nodes=[],cells=new Map(),parent=[],sizes=[];
 const cellKey=(x,z)=>x+','+z;
 const find=i=>{
  while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i];}
  return i;
 };
 const connect=(i,j)=>{
  if(i===j||nodes[i].edges.has(j))return;
  const a=nodes[i],b=nodes[j];
  const length=Math.hypot(navDistance(a.point,b.point),a.height-b.height);
  a.edges.set(j,length);b.edges.set(i,length);
  let x=find(i),z=find(j);
  if(x===z)return;
  if(sizes[x]<sizes[z])[x,z]=[z,x];
  parent[z]=x;sizes[x]+=sizes[z];
 };
 const nodeAt=(point,height=0)=>{
  const x=Math.floor(point[0]/navMergeRadius),z=Math.floor(point[1]/navMergeRadius);
  let id=-1,nearest=height===0?navMergeRadius:.1;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   for(const i of cells.get(cellKey(x+dx,z+dz))||[]){
    if(nodes[i].height!==height)continue;
    const distance=navDistance(point,nodes[i].point);
    if(distance<nearest){nearest=distance;id=i;}
   }
  }
  if(id!==-1)return id;
  id=nodes.length;
  nodes.push({point,height,edges:new Map()});parent.push(id);sizes.push(1);
  const key=cellKey(x,z),cell=cells.get(key);
  if(cell)cell.push(id);else cells.set(key,[id]);
  return id;
 };
 for(const {a,b,times} of segments){
  let prev=-1;
  for(const t of times.sort((a,b)=>a-b)){
   const id=nodeAt(navPoint(a,b,t));
   if(prev!==-1&&prev!==id&&navConnectorClear(nodes[prev].point,nodes[id].point))connect(prev,id);
   prev=id;
  }
 }

 for(const z of campusFootbridges){
  const s=bridgeShape,deckHeight=s.deckY+s.deckThickness/2;
  const westDeck=nodeAt([s.west,z],deckHeight),eastDeck=nodeAt([s.east,z],deckHeight);
  connect(westDeck,eastDeck);
  if(z===westNorthRamp.z){
   const r=westNorthRamp;
   const lip=nodeAt([r.x,r.z],r.yTop);
   const endOfApron=nodeAt([r.x,r.z-r.apron],r.yTop);
   const toe=nodeAt([r.x,r.z-r.length]);
   connect(westDeck,lip);connect(lip,endOfApron);connect(endOfApron,toe);
  }
  for(const [x,deck] of [[s.west-s.stairWidth/2,westDeck],[s.east+s.stairWidth/2,eastDeck]]){
   const top=nodeAt([x,z],stairCenterHeight(0)+s.stairThickness/2),landing=nodeAt([x,z+s.stairLength]);
   connect(deck,top);connect(top,landing);
  }
 }
 // Add the shortest unobstructed links between components, staying off the carriageway.
 const ground=nodes.flatMap((node,i)=>node.height===0?[i]:[]);
 const links=[];
 for(let a=0;a<ground.length;a++){
  const i=ground[a],p=nodes[i].point;
  for(let b=0;b<a;b++){
   const j=ground[b],q=nodes[j].point;
   if(find(i)===find(j)||navShore(p[0])*navShore(q[0])===-1)continue;
   const distance=navDistance(p,q);
   if(distance<35)links.push({i,j,distance});
  }
 }
 for(const {i,j} of links.sort((a,b)=>a.distance-b.distance)){
  if(find(i)!==find(j)&&navConnectorClear(nodes[i].point,nodes[j].point))connect(i,j);
 }
 // Isolated mapped fragments can lie outside the continuous campus walking network.
 const componentCount=new Set(nodes.map((_,i)=>find(i))).size;
 const main=ground.reduce((best,i)=>best===-1||sizes[find(i)]>sizes[find(best)]?i:best,-1);
 const access=ground.filter(i=>find(i)===find(main));
 return {nodes,access,componentCount};
}

function snapNavEndpoint(point,graph){
 const shore=navShore(point[0]);
 const candidates=graph.access.filter(i=>shore*navShore(graph.nodes[i].point[0])!==-1)
  .map(i=>({i,distance:navDistance(point,graph.nodes[i].point)}))
  .sort((a,b)=>a.distance-b.distance);
 const nearest=candidates[0];
 if(!nearest)return null;
 const clear=candidates.find(({i,distance})=>distance<=nearest.distance+35&&navConnectorClear(point,graph.nodes[i].point));
 return clear?{id:clear.i,approach:clear.distance}:null;
}
// Fallbacks are on existing modeled roads. The visit button keeps the original observation point.
// The two west stops use Xiqu Zhonglu, visible in ov_west_lbl.jpg; m-01 uses the mapped
// residential lane just west of the annex in ov_north_lbl.jpg. Coordinates are model metres.
const alternateRouteStops=new Map([
 ['1047352415',{point:[-516.37,-148.13],road:'西区中路',label:'西区中路'}],
 ['w-03',{point:[-518.11,-148.63],road:'西区中路',label:'西区中路'}],
 ['m-01',{point:[26.24,-425.11],type:'living_street',label:'楼西侧道路'}]
]);
function locateRouteStop(place,graph){
 const preferred=getWalkSpawn(place),connection=snapNavEndpoint(preferred,graph);
 if(connection)return {point:preferred,connection};
 const alternate=alternateRouteStops.get(place.id);
 if(!alternate||!place.polygon)return null;
 const {point}=alternate,ring=place.polygon[0];
 if(blocked(...point)||ringContains(...point,ring))return null;
 const roads=DATA.roads.filter(r=>r.camp&&!r.bridge&&(alternate.road?r.name===alternate.road:r.type===alternate.type));
 const segments=roads.flatMap(r=>r.p.slice(1).map((b,i)=>({a:r.p[i],b,width:r.w}))).filter(s=>
  Math.max(s.a[0],s.b[0])+s.width/2>=point[0]-70&&Math.min(s.a[0],s.b[0])-s.width/2<=point[0]+70&&
  Math.max(s.a[1],s.b[1])+s.width/2>=point[1]-70&&Math.min(s.a[1],s.b[1])-s.width/2<=point[1]+70
 );
 // Check the whole last leg against the mapped road width as well as scene collision.
 const nearby=graph.access.map(i=>({i,d:navDistance(graph.nodes[i].point,point)})).filter(v=>v.d<=70).sort((a,b)=>a.d-b.d);
 for(const {i,d} of nearby){
  const node=graph.nodes[i].point;
  if(!navConnectorClear(node,point))continue;
  const samples=Math.max(1,Math.ceil(d/.45));
  let clear=true;
  for(let j=0;j<=samples;j++){
   const p=navPoint(node,point,j/samples);
   if(blocked(...p)||!segments.some(s=>segmentDistance(...p,s.a,s.b)<=s.width/2)){clear=false;break;}
  }
  if(!clear)continue;
  const gap=Math.min(...ring.map((a,j)=>segmentDistance(...point,a,ring[(j+1)%ring.length])));
  return {point,connection:{id:i,approach:d},label:alternate.label,gap};
 }
 return null;
}
function planPlaceRoute(from,to){
 const graph=navGraph??(navGraph=buildNavGraph());
 const start=locateRouteStop(from,graph),finish=from.id===to.id?start:locateRouteStop(to,graph);
 if(!start||!finish)return null;
 const route=computeWalkRoute(start.point,finish.point,start.connection,finish.connection);
 if(route){route.startStop=start;route.finishStop=finish;}
 return route;
}
function routePlaceTitle(place,stop){
 if(place.id==='543815688')return place.name+'（模型接入点，实际南门位置待核）';
 if(place.positionOnly)return place.name+'（候选范围附近）';
 return stop.label?place.name+'（'+stop.label+'，距模型外墙约 '+Math.round(stop.gap)+' 米）':place.name;
}
function computeWalkRoute(fromPt,toPt,startConnection=null,finishConnection=null){
 if(navDistance(fromPt,toPt)<.02)return {points:[fromPt],heights:[0],distance:0,minutes:0};
 const graph=navGraph??(navGraph=buildNavGraph());
 const start=startConnection||snapNavEndpoint(fromPt,graph),finish=finishConnection||snapNavEndpoint(toPt,graph);
 if(!start||!finish)return null;
 const {nodes}=graph,distances=new Float64Array(nodes.length).fill(Infinity);
 const previous=new Int32Array(nodes.length).fill(-1),visited=new Uint8Array(nodes.length);
 distances[start.id]=0;
 for(;;){
  let i=-1,best=Infinity;
  for(let j=0;j<nodes.length;j++){
   if(!visited[j]&&distances[j]<best){i=j;best=distances[j];}
  }
  if(i===-1||i===finish.id)break;
  visited[i]=1;
  for(const [j,length] of nodes[i].edges){
   const distance=best+length;
   if(distance<distances[j]){distances[j]=distance;previous[j]=i;}
  }
 }
 const distance=distances[finish.id]+start.approach+finish.approach;
 if(!Number.isFinite(distance))return null;
 const path=[];
 for(let i=finish.id;i!==-1;i=previous[i])path.push(nodes[i]);
 path.reverse();
 if(start.approach>.02)path.unshift({point:fromPt,height:0});
 if(finish.approach>.02)path.push({point:toPt,height:0});
 return {
  points:path.map(node=>node.point),heights:path.map(node=>node.height),
  distance,minutes:Math.max(1,Math.round(distance/78))
 };
}

function clearRouteMeshes(){
 for(const child of [...routeGroup.children]){
  routeGroup.remove(child);
  if(child.geometry!==routeRingGeometry&&child.geometry!==routeBeaconGeometry)child.geometry.dispose();
 }
}
function drawWalkRoute(route){
 clearRouteMeshes();
 const {points,heights}=route;
 const floor=(point,height)=>height===0?Math.max(.28,exteriorGrade(...point)+.14):height+.28;
 if(points.length>1){
  const ribbon=streetStrip(points,1.7,.28,routeRibbon);
  const positions=ribbon.geometry.getAttribute('position');
  for(let i=0;i<points.length;i++){
   const y=floor(points[i],heights[i]);
   positions.setY(i*2,y);positions.setY(i*2+1,y);
  }
  ribbon.geometry.computeVertexNormals();ribbon.geometry.computeBoundingSphere();
  ribbon.receiveShadow=false;routeGroup.add(ribbon);
 }
 for(const i of new Set([0,points.length-1])){
  const [x,z]=points[i],y=floor(points[i],heights[i]);
  const ring=new T.Mesh(routeRingGeometry,routeRing),beacon=new T.Mesh(routeBeaconGeometry,routeBeacon);
  ring.position.set(x,y+.04,z);beacon.position.set(x,y+4,z);
  routeGroup.add(ring,beacon);
 }
}
function drawWalkRouteOnMap(){
 const {points}=activeRoute;
 drawPath(mc,points,false);
 mc.lineCap='round';mc.lineJoin='round';mc.strokeStyle='#f4fff5';mc.lineWidth=8;mc.stroke();
 mc.strokeStyle='#17b882';mc.lineWidth=5;mc.stroke();
 for(const i of new Set([0,points.length-1])){
  mc.beginPath();mc.arc(...mp(...points[i]),5,0,TAU);
  mc.fillStyle=i===0?'#e7fff2':'#17b882';mc.fill();
  mc.strokeStyle='#0f7958';mc.lineWidth=2;mc.stroke();
 }
}
function syncRouteStartButton(){
 $('route-start').setAttribute('aria-pressed',String(Boolean(routeStart&&routeStart.id===selectId)));
}
function syncRouteBar(summary){
 $('route-summary').textContent=summary;
 $('route-bar').hidden=!summary;
 document.body.classList.toggle('route-visible',Boolean(summary));
 syncRouteStartButton();updateMap();
}
function clearWalkRoute(){
 routeStart=null;activeRoute=null;clearRouteMeshes();syncRouteBar('');
}
function setRouteStart(){
 const place=locations.get(selectId);
 if(!controlsEnabled||!place)return;
 routeStart=place;activeRoute=null;clearRouteMeshes();
 syncRouteBar('起点 '+place.name+' · 请选择目的地');
}
function navigateToSelection(){
 const destination=locations.get(selectId);
 if(!controlsEnabled||!destination)return;
 const start=routeStart||locations.get('south');
 const route=planPlaceRoute(start,destination);
 if(!route){
  activeRoute=null;clearRouteMeshes();
  syncRouteBar(start.name+' → '+destination.name+' · 未找到连通的步行路线');
  return;
 }
 activeRoute=route;drawWalkRoute(route);
 syncRouteBar(routePlaceTitle(start,route.startStop)+' → '+routePlaceTitle(destination,route.finishStop)+' · '+Math.round(route.distance)+' 米 · 约 '+route.minutes+' 分钟');
}
function clampFly(){
 flySpot.x=clamp(flySpot.x,-800,930);flySpot.z=clamp(flySpot.z,-780,785);
 let floor=.9;
 for(const o of obstacles)if(!o.positionOnly&&intersectRect(o.bb,flySpot.x,flySpot.z)&&inPoly(flySpot.x,flySpot.z,o.polygon))floor=Math.max(floor,o.h+1.7);
 flySpot.y=clamp(flySpot.y,floor,680);
}
let walkFloorHeight=.095;
function placeWalker(x,z){
 walkFloorHeight=exteriorGrade(x,z);
 flySpot.set(x,1.70+walkFloorHeight,z);
}
function stepWalker(x,z){
 const onActivityDeck=Math.abs(walkFloorHeight-eastDeck.y)<.39&&eastDeckAt(x,z)!==null;
 if(onActivityDeck){
  if(eastDeck.studioWalls.some(s=>intersectRect(s.bounds,x,z,.10)&&ringContains(x,z,s.ring)))return;
 }else if(blocked(x,z))return;
 const base=exteriorGrade(x,z),bridge=bridgeSurface(x,z);
 // The road beneath the span remains passable. Enter the deck by climbing either staircase.
 const floor=bridge!==null&&Math.abs(bridge-walkFloorHeight)<.39?Math.max(base,bridge):base;
 if(floor-walkFloorHeight>=.39)return;
 if(walkFloorHeight-floor>=.39&&bridgeSurface(flySpot.x,flySpot.z)!==null&&walkFloorHeight>exteriorGrade(flySpot.x,flySpot.z)+.39)return;
 flySpot.x=x;flySpot.z=z;walkFloorHeight=floor;
}
function goPerson(o,instant=false){
 if(!o)return;
 const [x,z]=o.point;
 if(mode==='walk'){
  const [a,d]=getWalkSpawn(o);placeWalker(a,d);
  if(o.id==='south'){yaw=.055;pitch=.045;}
  else if(o.id==='442376437'){yaw=Math.atan2(a-(-66),d-360);pitch=.16;}
  else{yaw=Math.atan2(a-x,d-z);pitch=Math.min(.42,Math.atan2(Math.max(1.8,o.h*.52)-1.70,Math.hypot(a-x,d-z)));}
 }else{
  const target=V(x,Math.max(3,o.h*.6),z), size=o.bb?Math.max(o.bb[2]-o.bb[0],o.bb[3]-o.bb[1]):45;
  flySpot.set(x+size*.54+22,Math.max(o.h+19,size*.44),z+size*.73+18);clampFly();
  const dir=target.sub(flySpot).normalize();yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(dir.y);
 }
 moveVelocity.set(0,0,0);
}
function moveTo(o){
 if(o.id==='metro-c'&&mode==='orbit'){
  travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},
   to:{focus:V(o.point[0]+1.2,1.75,o.point[1]+2.3),r:31,phi:.28,theta:-1.05}};
  return;
 }
 if(mode!=='orbit'){goPerson(o);return;}
 const [x,z]=o.point,sz=o.bb?Math.max(o.bb[2]-o.bb[0],o.bb[3]-o.bb[1]):(o.zone==='sport'?175:44);
 const plan={focus:V(x,Math.min(26,o.h*.47),z),r:clamp(sz*1.72+44,113,370),phi:o.zone==='sport'?1.07:.79,theta:o.id==='320605372'?.18:o.id==='839812059'?.24:.46};
 travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:plan};
}
function updateCamera(dt){
 if(cinemaTour.active){
  updateCinemaTour(dt);
  const near=clamp(camera.position.y*.032,1.1,22);
  if(Math.abs(camera.near-near)>.03){camera.near=near;camera.updateProjectionMatrix();}
  sky.position.copy(camera.position);
  return;
 }
 if(mode==='orbit'){
  if(travel){
   const t=clamp((performance.now()-travel.start)/1050,0,1),u=t*t*(3-2*t);
   const {from,to}=travel;orbit.focus.lerpVectors(from.focus,to.focus,u);orbit.r=lerp(from.r,to.r,u);orbit.phi=lerp(from.phi,to.phi,u);
   const offset=Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));orbit.theta=from.theta+offset*u;
   if(t===1)travel=null;
  }
  camera.position.set(orbit.focus.x+Math.sin(orbit.theta)*Math.cos(orbit.phi)*orbit.r,
   orbit.focus.y+Math.sin(orbit.phi)*orbit.r,orbit.focus.z+Math.cos(orbit.theta)*Math.cos(orbit.phi)*orbit.r);
  camera.lookAt(orbit.focus);
 }else{
  const speed=mode==='walk'?(movementKey('ShiftLeft')||movementKey('ShiftRight')?10.5:4.3):(movementKey('ShiftLeft')||movementKey('ShiftRight')?98:35);
  const dir=V(),fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const front=Number(movementKey('KeyW')||movementKey('ArrowUp'))-Number(movementKey('KeyS')||movementKey('ArrowDown'));
  const side=Number(movementKey('KeyD')||movementKey('ArrowRight'))-Number(movementKey('KeyA')||movementKey('ArrowLeft'));
  dir.set(fx*front+rx*side,mode==='fly'?Number(movementKey('Space')||movementKey('KeyE'))-Number(movementKey('KeyC')||movementKey('KeyQ')):0,fz*front+rz*side);
  if(dir.lengthSq()>0)dir.normalize().multiplyScalar(speed);
  moveVelocity.lerp(dir,1-Math.exp(-dt*13));
  const dx=moveVelocity.x*dt,dz=moveVelocity.z*dt;
  if(mode==='walk'){
   stepWalker(flySpot.x+dx,flySpot.z);
   stepWalker(flySpot.x,flySpot.z+dz);
   const bob=Math.sin(elapsed*10)*Math.min(.029,Math.hypot(moveVelocity.x,moveVelocity.z)*.005);
   const target=1.70+walkFloorHeight+bob;
   flySpot.y=lerp(flySpot.y,target,1-Math.exp(-dt*16));
  }else{
   flySpot.addScaledVector(moveVelocity,dt);clampFly();
  }
  camera.position.copy(flySpot);camera.rotation.set(pitch,yaw,0,'YXZ');
 }
 const near=mode==='walk'?.17:mode==='fly'?clamp(camera.position.y*.031,.21,15):clamp(orbit.r*.032,1.25,27);
 if(Math.abs(camera.near-near)>.03){camera.near=near;camera.updateProjectionMatrix();}
 sky.position.copy(camera.position);
}
function spin(dx,dy){yaw-=dx*.00235;pitch=clamp(pitch-dy*.00225*(invertLook?-1:1),-1.46,1.41);}
function pointRay(x,y){
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,-y/innerHeight*2+1),camera);
 const hit=ray.intersectObjects(modelMeshes,false).find(h=>h.object.userData.place);
 if(hit)choose(hit.object.userData.place);
}
const canvas=renderer.domElement;
canvas.tabIndex=0;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(!controlsEnabled)return;
 if(cinemaTour.active){
  if(pointer.down)return;
  pointer.id=e.pointerId;pointer.down=true;pointer.moved=false;
  pointer.x=pointer.lastX=e.clientX;pointer.y=pointer.lastY=e.clientY;
  pointer.button=e.button;pointer.touch=e.pointerType==='touch';
  cinemaTour.dragging=true;
  try{canvas.setPointerCapture(e.pointerId);}catch{}
  return;
 }
 if(tourActive)stopTour();
 if(pointer.down)return;
 pointer.id=e.pointerId;
 pointer.down=true;pointer.moved=false;pointer.x=pointer.lastX=e.clientX;pointer.y=pointer.lastY=e.clientY;
 pointer.button=e.button;pointer.touch=e.pointerType==='touch';
 try{canvas.setPointerCapture(e.pointerId);}catch{}
});
canvas.addEventListener('pointermove',e=>{
 if(document.pointerLockElement===canvas||!pointer.down||e.pointerId!==pointer.id)return;
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>3)pointer.moved=true;
 const dx=e.clientX-pointer.lastX,dy=e.clientY-pointer.lastY;pointer.lastX=e.clientX;pointer.lastY=e.clientY;
 if(!pointer.moved)return;
 if(cinemaTour.active){
  cinemaTour.lookYaw=clamp(cinemaTour.lookYaw-dx*.0026,-.85,.85);
  cinemaTour.lookPitch=clamp(cinemaTour.lookPitch-dy*.0022,-.36,.42);
  return;
 }
 if(mode==='orbit'){
  travel=null;
  if(pointer.button===2||pointer.button===1||e.shiftKey){
   const s=orbit.r*.0019,ux=Math.cos(orbit.theta),uz=-Math.sin(orbit.theta),vx=Math.sin(orbit.theta),vz=Math.cos(orbit.theta);
   orbit.focus.x=clamp(orbit.focus.x+s*(-ux*dx+vx*dy),-680,715);
   orbit.focus.z=clamp(orbit.focus.z+s*(-uz*dx+vz*dy),-574,550);
  }else{orbit.theta-=dx*.0051;orbit.phi=clamp(orbit.phi+dy*.0048,.18,1.553);}
 }else spin(dx,dy);
});
canvas.addEventListener('pointerup',e=>{
 if(!pointer.down||e.pointerId!==pointer.id)return;
 pointer.down=false;
 if(cinemaTour.active){cinemaTour.dragging=false;return;}
 if(pointer.moved||e.button!==0)return;
 if(mode==='orbit')pointRay(e.clientX,e.clientY);
 else if(!pointer.touch&&document.pointerLockElement!==canvas&&canvas.requestPointerLock){
  try{const requested=canvas.requestPointerLock();if(requested?.catch)requested.catch(()=>showToast('可按住鼠标拖动转向'));}catch{showToast('可按住鼠标拖动转向');}
 }else if(document.pointerLockElement===canvas)pointRay(innerWidth/2,innerHeight/2);
});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
 if(e.pointerId===pointer.id){pointer.down=false;cinemaTour.dragging=false;}
});
canvas.addEventListener('wheel',e=>{
 if(cinemaTour.active){e.preventDefault();return;}
 if(mode==='orbit'){e.preventDefault();travel=null;orbit.r=clamp(orbit.r*Math.exp(e.deltaY*.001),35,1440);}
}, {passive:false});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&mode!=='orbit')spin(e.movementX,e.movementY);});
document.addEventListener('pointerlockchange',()=>{
 pointer.down=false;
 if(!document.pointerLockElement)resetMovement();
});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,select,textarea,[contenteditable="true"]')||document.querySelector('dialog[open]')||!controlsEnabled)return;
 if(e.code==='Space'&&e.target?.closest?.('button,a[href]'))return;
 if(cinemaTour.active){
  if(e.code==='Escape'){e.preventDefault();stopCinemaTour({keepCamera:true});return;}
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggleCinemaPause();return;}
  if(e.code==='ArrowRight'){e.preventDefault();stepCinemaChapter(1);return;}
  if(e.code==='ArrowLeft'){e.preventDefault();stepCinemaChapter(-1);return;}
  if(e.code==='Digit1'||e.code==='Digit2'||e.code==='Digit3'){modeControl({Digit1:'orbit',Digit2:'walk',Digit3:'fly'}[e.code]);return;}
  if(e.code==='KeyH')return;
 }
 if(e.code==='Digit1')modeControl('orbit');
 if(e.code==='Digit2')modeControl('walk');
 if(e.code==='Digit3')modeControl('fly');
 if(e.code==='KeyR'&&!e.repeat)doReset();
 if(e.code==='KeyH'&&!e.repeat)toggleClean(!document.body.classList.contains('clean'));
 if(mode!=='orbit'&&/^(Key[WASDQEC]|Space|Shift|Arrow)/.test(e.code)){keys.add(e.code);e.preventDefault();}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',resetMovement);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetMovement();});
for(const bt of $('touch-controls').querySelectorAll('button')){
 bt.addEventListener('pointerdown',e=>{
  if(!controlsEnabled||mode==='orbit')return;
  e.preventDefault();touchKeys.set(e.pointerId,bt.dataset.key);bt.setPointerCapture(e.pointerId);
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])bt.addEventListener(evt,e=>touchKeys.delete(e.pointerId));
}
const navMap=$('map'),mc=navMap.getContext('2d'),baseMap=document.createElement('canvas');
baseMap.width=navMap.width;baseMap.height=navMap.height;
const bc=baseMap.getContext('2d'),mw=baseMap.width,mh=baseMap.height;
const mapBounds=[-585,-470,630,430];
const mapScale=Math.min((mw-16)/(mapBounds[2]-mapBounds[0]),(mh-16)/(mapBounds[3]-mapBounds[1]));
const mapCenterX=(mapBounds[0]+mapBounds[2])/2,mapCenterZ=(mapBounds[1]+mapBounds[3])/2;
const mp=(x,z)=>[mw/2+(x-mapCenterX)*mapScale,mh/2+(z-mapCenterZ)*mapScale];
let displayedMap=null;
function mapWorldPoint(px,py,view){
 const dx=px-mw/2,dy=py-mh/2,c=Math.cos(view.angle),s=Math.sin(view.angle);
 return [view.worldX+(c*dx-s*dy)/mapScale,view.worldZ+(s*dx+c*dy)/mapScale];
}
function drawCompass(angle){
 mc.save();mc.translate(mw-21,26);mc.rotate(-angle);
 mc.fillStyle='#f5f8ef';mc.beginPath();mc.arc(0,0,17,0,TAU);mc.fill();
 mc.fillStyle='#28483b';mc.beginPath();mc.moveTo(0,-14);mc.lineTo(-5,-3);mc.lineTo(5,-3);mc.fill();
 mc.font='700 12px sans-serif';mc.textAlign='center';mc.fillText('N',0,10);mc.restore();
}
function drawPath(ctx,p,close){ctx.beginPath();p.forEach(([x,z],i)=>{const q=mp(x,z);if(i)ctx.lineTo(...q);else ctx.moveTo(...q);});if(close)ctx.closePath();}
function bakeMap(){
 bc.fillStyle='#e3e9df';bc.fillRect(0,0,mw,mh);
 for(const p of [...DATA.boundary,...DATA.west]){drawPath(bc,p[0],true);bc.fillStyle='#b8ccaa';bc.fill();bc.strokeStyle='#779171';bc.lineWidth=1.5;bc.stroke();}
 for(const r of DATA.roads){
  drawPath(bc,r.p,false);bc.strokeStyle=r.camp?'#f4f2e4':'#c4cfc2';bc.lineWidth=r.w*(r.camp?.42:.47);bc.stroke();
 }
 for(const f of DATA.fields.slice().sort((a,b)=>(a.type==='soccer')-(b.type==='soccer'))){
  drawPath(bc,f.poly,true);bc.fillStyle=f.type==='soccer'?'#7ba370':f.type==='track'?'#b87965':'#92aec0';bc.fill();
  if(f.type==='soccer'){
   const pitch=stadiumPitches.get(f.id)||pitchFootprint(f),w=pitch.width/2,h=pitch.length/2;
   bc.lineWidth=.68;bc.strokeStyle='#f2f1d7';
   drawPath(bc,[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,z])=>pitch.world(x,z)),true);bc.stroke();
   drawPath(bc,[pitch.world(-w,0),pitch.world(w,0)],false);bc.stroke();
   const circle=Array.from({length:25},(_,i)=>pitch.world(Math.cos(i*Math.PI/12)*9.15,Math.sin(i*Math.PI/12)*9.15));
   drawPath(bc,circle,true);bc.stroke();
  }
 }
 drawPath(bc,DATA.water,true);bc.fillStyle='#72a9a1';bc.fill();
 for(const o of DATA.buildings){
  drawPath(bc,o.polygon[0],true);
  if(o.positionOnly){bc.save();bc.setLineDash([2,2]);bc.strokeStyle='#705839';bc.lineWidth=1;bc.stroke();bc.restore();continue;}
  bc.fillStyle=o.zone==='city'?'#cbd1c6':o.zone==='west'?'#a58368':'#89948a';bc.fill();
 }
}
function updateMap(){
 if($('mapbox').classList.contains('collapsed'))return;
 const me=mode==='orbit'?orbit.focus:camera.position,[x,z]=mp(me.x,me.z);
 const dir=V();camera.getWorldDirection(dir);const a=Math.atan2(dir.x,-dir.z);
 const rotateUp=headingUp&&mode!=='orbit';
 displayedMap=rotateUp?{worldX:me.x,worldZ:me.z,angle:a}:{worldX:mapCenterX,worldZ:mapCenterZ,angle:0};
 mc.fillStyle='#e3e9df';mc.fillRect(0,0,mw,mh);
 mc.save();
 if(rotateUp){mc.translate(mw/2,mh/2);mc.rotate(-a);mc.translate(-x,-z);}
 mc.drawImage(baseMap,0,0);
 if(activeRoute)drawWalkRouteOnMap();
 if(selectId){const q=locations.get(selectId),[sx,sd]=mp(...q.point);mc.strokeStyle='#275a44';mc.lineWidth=2.5;mc.beginPath();mc.arc(sx,sd,6.5,0,TAU);mc.stroke();}
 mc.restore();
 mc.save();
 if(rotateUp)mc.translate(mw/2,mh/2);else{mc.translate(x,z);mc.rotate(a);}
 mc.fillStyle='#1e664f';mc.strokeStyle='#fffef0';mc.lineWidth=2;
 mc.beginPath();mc.moveTo(0,-12);mc.lineTo(7,7);mc.lineTo(0,4);mc.lineTo(-7,7);mc.closePath();mc.fill();mc.stroke();mc.restore();
 drawCompass(displayedMap.angle);
 $('coords').textContent=mode==='fly'?Math.round(camera.position.y)+' m':(rotateUp?'↑ 视角朝上':'北 ↑');
}
navMap.addEventListener('click',e=>{
 if(!controlsEnabled||!displayedMap)return;
 const rect=navMap.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const [x,z]=mapWorldPoint((e.clientX-rect.left)*mw/rect.width,(e.clientY-rect.top)*mh/rect.height,displayedMap);
 if(x<mapBounds[0]||x>mapBounds[2]||z<mapBounds[1]||z>mapBounds[3])return;
 if(mode==='orbit'){travel={start:performance.now()-140,from:{...orbit,focus:orbit.focus.clone()},to:{...orbit,focus:V(x,2,z),r:Math.min(orbit.r,470)}};}
 else if(mode==='walk'){
  if(blocked(x,z)){
   const building=obstacles.find(o=>locations.has(o.id)&&intersectRect(o.bb,x,z)&&inPoly(x,z,o.polygon));
   if(building)goPerson(building);
   else showToast('此处无法步行，请选择附近的道路或广场');
  }else{placeWalker(x,z);moveVelocity.set(0,0,0);}
 }else{flySpot.x=x;flySpot.z=z;moveVelocity.set(0,0,0);clampFly();}
});
const pins=featured.map(id=>{
 const o=locations.get(id);if(!o)return null;
 const bt=document.createElement('button');bt.className='pin';bt.textContent=o.name;bt.hidden=true;
 bt.addEventListener('click',()=>choose(id,true));
 $('labels').appendChild(bt);return [o,bt];
}).filter(Boolean);
const projectV=V();
function renderLabels(){
 const rects=[];
 for(const [o,bt] of pins){
  bt.hidden=true;
  if(cinemaTour.active||!$('show-labels').checked||mode!=='orbit'||orbit.r>1220)continue;
  const [x,z]=o.labelPoint||o.point;projectV.set(x,Math.max(3.3,o.h+4),z).project(camera);
  if(projectV.z>1||Math.abs(projectV.x)>.94||Math.abs(projectV.y)>.91)continue;
  const xp=(projectV.x+1)*innerWidth/2,yp=(1-projectV.y)*innerHeight/2;
  if(xp<($('atlas').hidden?25:Math.min(300,innerWidth*.41))||yp<96||yp>innerHeight-130)continue;
  const w=o.name.length*11+14;
  if(rects.some(([x,y,d])=>Math.abs(x-xp)<(w+d)/2+8&&Math.abs(y-yp)<26))continue;
  rects.push([xp,yp,w]);bt.style.left=xp+'px';bt.style.top=yp+'px';bt.hidden=false;
 }
}
function doReset(){
 if(!controlsEnabled)return;clearTarget();if(mode==='orbit')resetOrbit();else modeControl(mode,true);
}
const aerialSunHour=11.5;
const presetSunHours={day:aerialSunHour,gold:18.25,night:20,rain:12.5};
const campusLatitude=39.874*Math.PI/180;
const solarDeclination=9*Math.PI/180;
const solarColor=new T.Color();
let sunHourCustomized=false;
let followBeijingTime=true,calendarTimer=null,lastCalendarMinute=-1;
// True solar time at the campus longitude using the NOAA fractional-year approximation.
// https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF
function beijingSun(date){
 const local=new Date(date.getTime()+8*3600000);
 const year=local.getUTCFullYear(),start=Date.UTC(year,0,1);
 const days=(Date.UTC(year+1,0,1)-start)/86400000;
 const day=Math.floor((local.getTime()-start)/86400000);
 const hour=local.getUTCHours()+local.getUTCMinutes()/60;
 const g=2*Math.PI/days*(day+(hour-12)/24);
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const angle=(hour*15+eq/4+DATA.origin[0]-120-180)*Math.PI/180;
 const cd=Math.cos(dec),sd=Math.sin(dec),cl=Math.cos(campusLatitude),sl=Math.sin(campusLatitude);
 const direction=[-cd*Math.sin(angle),sl*sd+cl*cd*Math.cos(angle),sl*cd*Math.cos(angle)-cl*sd];
 const altitude=Math.asin(direction[1])*180/Math.PI;
 return {hour,direction,mode:altitude< -4?'night':altitude<9?'gold':'day',morning:angle<0};
}
function useBeijingLight(date=new Date()){
 const sun=beijingSun(date),label=sun.mode==='gold'&&sun.morning?'晨光':timeNames[sun.mode];
 if(!followBeijingTime||lightMode!==sun.mode||lastCalendarMinute<0||sunHourCustomized)applyLight(sun.mode);
 followBeijingTime=true;sunHourCustomized=false;
 if(sun.mode!=='night')applySolarDirection(sun.direction);
 syncSunControls(sun.hour);$('time').textContent=label;$('light-time').value='auto';
 $('time').title='北京时间 '+$('sun-clock').textContent+' · '+label+'，点击切换光照';
 $('sun-follow').setAttribute('aria-pressed','true');
 if($('cinema-time'))$('cinema-time').textContent=label;
 lastCalendarMinute=Math.floor(date.getTime()/60000);
}
function useManualLight(){
 followBeijingTime=false;$('sun-follow').setAttribute('aria-pressed','false');$('time').title='切换光照';
}
function refreshCampusCalendar(){
 clearTimeout(calendarTimer);calendarTimer=null;
 if(!controlsEnabled||document.hidden||contextLost)return;
 const date=new Date(),season=beijingSeason(date);
 if($('campus-season').value==='auto'&&season!==seasonalScene.season)changeCampusSeason('auto',seasonalScene.snow);
 if(followBeijingTime&&lastCalendarMinute!==Math.floor(date.getTime()/60000))useBeijingLight(date);
 // Wake at a minute boundary. The campus frame loop and simulations stay independent.
 calendarTimer=setTimeout(refreshCampusCalendar,60010-date.getTime()%60000);
}

function smoothSunStep(from,to,value){
 const t=clamp((value-from)/(to-from),0,1);
 return t*t*(3-2*t);
}
function solarDirection(hour){
 // Campus coordinates are east, up, south. The slider uses solar noon at 12:30.
 const angle=(hour-12.5)*Math.PI/12;
 const cosDecl=Math.cos(solarDeclination),sinDecl=Math.sin(solarDeclination);
 const cosLat=Math.cos(campusLatitude),sinLat=Math.sin(campusLatitude);
 return [
  -cosDecl*Math.sin(angle),
  sinLat*sinDecl+cosLat*cosDecl*Math.cos(angle),
  sinLat*cosDecl*Math.cos(angle)-cosLat*sinDecl
 ];
}
function applySolarDirection(direction){
 skyUniforms.sunDir.value.set(...direction).normalize();
 sunlight.position.copy(skyUniforms.sunDir.value).multiplyScalar(1020).add(sunlight.target.position);
 shadowFraming.span=-1;
 sunlight.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
function setAerialSunDirection(){
 // Preserve the calibrated aerial azimuth and set the horizontal shadow to 1.2 times object height.
 const [east,,south]=lightSet.day.sun;
 applySolarDirection([east,Math.hypot(east,south)/1.2,south]);
}
function syncSunControls(hour){
 const minutes=Math.round(hour*60),h=Math.floor(minutes/60);
 const label=String(h).padStart(2,'0')+':'+String(minutes-60*h).padStart(2,'0');
 for(const suffix of ['','-preferences']){
  const slider=$('sun-hour'+suffix);
  slider.value=hour;slider.setAttribute('aria-valuetext',label);
  $('sun-clock'+suffix).textContent=label;
 }
}
function blendSolarColor(color,night,twilight,day,light,clear){
 color.set(night).lerp(solarColor.set(twilight),light).lerp(solarColor.set(day),clear);
}
function applySunHour(hour){
 if(!Number.isFinite(hour))return;
 useManualLight();hour=clamp(hour,0,23+59/60);
 const direction=solarDirection(hour);
 const altitude=direction[1],day=lightSet.day,gold=lightSet.gold,night=lightSet.night;
 const light=smoothSunStep(-.105,.15,altitude);
 const clear=smoothSunStep(.12,.57,altitude);
 const dark=Math.max(1-smoothSunStep(6,7,hour),smoothSunStep(18.75,19.75,hour));
 const glow=light*(1-clear);
 sunHourCustomized=true;
 syncSunControls(hour);
 $('time').textContent='日照';$('light-time').value='custom';if($('cinema-time'))$('cinema-time').textContent='日照';
 applySolarDirection(direction);
 blendSolarColor(skyUniforms.top.value,night.top,gold.top,day.top,light,clear);
 blendSolarColor(skyUniforms.horizon.value,night.horizon,'#f4aa84',day.horizon,light,clear);
 blendSolarColor(skyUniforms.sunTint.value,'#182643','#ffc48a',day.tint,light,clear);
 skyUniforms.clouds.value=lerp(night.clouds,day.clouds,light);
 skyUniforms.panoramaMix.value=0;skyUniforms.dayPhase.value=glow;
 blendSolarColor(sunlight.color,night.color,'#ffc68e',day.color,light,clear);
 sunlight.intensity=day.intensity*smoothSunStep(-.01,.29,altitude);
 blendSolarColor(hemi.color,night.hemi[0],gold.hemi[0],day.hemi[0],light,clear);
 blendSolarColor(hemi.groundColor,night.hemi[1],gold.hemi[1],day.hemi[1],light,clear);
 hemi.intensity=lerp(.27,day.hemi[2],light);
 blendSolarColor(fog.color,night.fog,gold.fog,day.fog,light,clear);
 fog.density=lerp(night.density,lerp(gold.density,day.density,clear),light);
 renderer.toneMappingExposure=lerp(night.exposure,day.exposure,light);
 M.lamp.emissiveIntensity=lerp(lerp(day.lamp,gold.lamp,glow),night.lamp,dark);
 windowLit.emissiveIntensity=lerp(lerp(day.windows,gold.windows,glow),night.windows,dark);
 blendSolarColor(windowLit.color,'#b8865d','#788087','#647789',1-dark,clear);
 for(const entry of nightEmissiveEntries){
  entry.mat.emissiveIntensity=lerp(lerp(entry.day,entry.gold,glow),entry.night,dark);
 }
 cityNight.value=lerp(glow*.16,.8,dark);
 lampIntensity.value=lerp(glow*.20,.85,dark);
 if(lampPools)lampPools.visible=lampIntensity.value>.001;
 for(const p of accentLights){
  p.intensity=p.userData.strength*lerp(glow*.13,1,dark);
  p.visible=p.intensity>.001;
 }
}
function setTime(k){
 if(!controlsEnabled)return;
 if(k==='auto'){useBeijingLight();return;}
 if(!Object.hasOwn(lightSet,k))return;
 const wasAutomatic=followBeijingTime;useManualLight();
 if(wasAutomatic||k!==lightMode||sunHourCustomized)applyLight(k);
 sunHourCustomized=false;
 if(k==='day')setAerialSunDirection();
 $('time').textContent=timeNames[k];$('light-time').value=k;if($('cinema-time'))$('cinema-time').textContent=timeNames[k];
 syncSunControls(presetSunHours[k]);
}
function openDialog(id){if(document.pointerLockElement)document.exitPointerLock();resetMovement();$(id).showModal();}
for(const k of Object.keys(modeNames))$(k).addEventListener('click',()=>modeControl(k));
$('reset').addEventListener('click',doReset);
$('route-start').addEventListener('click',setRouteStart);
$('route-go').addEventListener('click',navigateToSelection);
$('route-clear').addEventListener('click',clearWalkRoute);
$('views').addEventListener('click',()=>openDialog('views-dialog'));
$('clean-view').addEventListener('click',()=>{$('views-dialog').close();toggleClean(true);});
$('leave-clean').addEventListener('click',()=>toggleClean(false));
const cameraPresets=new Set(['teaching1-south-range']);
for(const button of document.querySelectorAll('#views-dialog [data-camera]')){
 cameraPresets.add(button.dataset.camera);
 button.addEventListener('click',()=>{$('views-dialog').close();useCamera(button.dataset.camera);});
}

const CINEMA_ROUTE=[
 {cam:[-242,42,488],aim:[-204,12,360]},
 {cam:[-166,48,368],aim:[-206,22,222]},
 {cam:[-132,58,250],aim:[-206,24,178]},
 {cam:[-138,60,128],aim:[-226,18,52]},
 {cam:[-246,56,114],aim:[-290,16,20]},
 {cam:[-342,74,-46],aim:[-412,18,-195]},
 {cam:[-246,62,-238],aim:[-102,15,-225]},
 {cam:[-110,52,-206],aim:[-32,14,-182]},
 {cam:[84,58,-106],aim:[232,18,-14]},
 {cam:[152,48,82],aim:[252,15,66]},
 {cam:[236,52,184],aim:[336,18,272]},
 {cam:[378,64,246],aim:[248,18,286]},
 {cam:[336,64,382],aim:[148,17,318]},
 {cam:[188,58,424],aim:[128,17,320]},
 {cam:[28,46,444],aim:[-64,14,344]},
 {cam:[-122,64,462],aim:[-136,18,230]},
 {cam:[-176,106,512],aim:[-96,16,110]}
];
const CINEMA_CHAPTERS=[
 {id:'south',u:0.032,range:[0.000,0.082],tag:'校园南门 · 礼仪主轴',name:'北京工业大学南门',sub:'双龙路主入口 · 校训照壁与中轴大道',meta:'礼仪主轴门户',pinPos:[-203.1,13,393.6],desc:'从南门广场缓步升空切入校园南北中轴，入口照壁背面镌刻金色校训“不息为体，日新为道”，指引着前方开阔的日新广场。'},
 {id:'320605372',u:0.112,range:[0.082,0.160],tag:'核心地标 · 科研枢纽',name:'科学楼与日新广场',sub:'斜拉玻璃雨篷 · 东侧双层空中飞翼',meta:'主体 13 层 · 局部 15 层',pinPos:[-206.1,67.5,253.0],desc:'校园中轴线上的最高标志性塔楼，南向正立面展开轻盈悬挑斜拉雨篷，东侧双层飞翼连廊与三面国旗旗杆共同围合出日新广场。'},
 {id:'839812059',u:0.200,range:[0.160,0.252],tag:'学术中心 · 文化地标',name:'逸夫图书馆与信息楼',sub:'玻璃采光顶 · 圆舷窗与环形中心庭院',meta:'檐高 23.9 m · 地上五层',pinPos:[-203.4,29.5,39.0],desc:'校本部中部的学术核心，图书馆玻璃采光中庭迎光纳景，西邻信息楼的南北两翼围出庭院。西侧主楼中段较高，竖排楼名与圆窗位于朝西的立面；东侧独立楼只有三层。'},
 {id:'839812063',u:0.285,range:[0.252,0.348],tag:'跨街西区 · 教学科研',name:'西区与西大望路天桥',sub:'两座人行天桥横跨 · 基础楼与智研楼',meta:'基础楼 36 m · 11 层',pinPos:[-472.8,41, -230.1],desc:'越过西大望路两座过街人行天桥俯瞰西区校园，暖棕陶瓦坡顶的基础楼与高耸科研楼宇错落有致，串联起两岸师生的日常动线。'},
 {id:'543815681',u:0.375,range:[0.348,0.428],tag:'礼仪殿堂 · 文化演艺',name:'大礼堂与初心广场',sub:'西向白色门框 · 六柱五开间门厅',meta:'校核 15.5 m · 正西礼仪立面',pinPos:[-95.9,21.5,-231.7],desc:'初心广场东侧的城市文化客厅，西门厅上层是连续玻璃带，下层六道浅色方柱围出三组入口和两扇侧窗，外侧两跨开敞，迎接着全校重大庆典与演出。'},
 {id:'543815680',u:0.445,range:[0.428,0.495],tag:'体育生活 · 北区聚落',name:'游泳馆与北区宿舍',sub:'蔚蓝弧形屋顶 · 半圆楼梯筒宿舍群',meta:'游泳馆 14.5 m · 金属拱顶',pinPos:[-40.9,20.5,-168.2],desc:'掠过清亮弧形屋面的游泳馆，北侧是10、11号宿舍。沿跑道的一翼有成排绿玻璃凸窗和凸出屋面的弧形梯间，转到上方能看到楼内三个露天天井。'},
 {id:'442376594',u:0.525,range:[0.495,0.580],tag:'现代东区 · 立体校园',name:'第四教学楼与空中连桥',sub:'双层钢桁架过街连廊 · 通透交通核',meta:'模型估高 28.5 m · 西端折返楼梯',pinPos:[227.8,34,-20],desc:'崔愷院士团队打造的现代东区教学群代表作，第四教学楼西端设有外露的折返楼梯，东侧连桥通往理科楼，南立面的楼名位于靠西的红砖实墙。'},
 {id:'442376590',u:0.602,range:[0.580,0.648],tag:'艺术设计学院 · 视觉艺术馆',name:'艺术楼与入口大台阶',sub:'转角悬挑百叶 · 白色石材门楣',meta:'模型估高 25.5 m · 6 层',pinPos:[251.2,31,71.1],desc:'从入口台阶仰望，角部挑出的深色百叶在阳光下露出暖红下沿。白色石材上的双语题字位于百叶上方。艺术楼一层与地下一层设有视觉艺术馆。'},
 {id:'442376588',u:0.680,range:[0.648,0.752],tag:'水岸记忆 · 东区南麓',name:'月亮湖与三面红旗',sub:'亲水木栈桥 · S 形红砖楼与白飘带檐口',meta:'实训/城建/软件楼群 · 30 m',pinPos:[341.5,35.5,297],desc:'穿过木质栈桥环抱的月亮湖，东南侧三栋俗称“三面红旗”的实训、城建与软件楼以 S 形红砖立面配白色水平飘带，在林梢掩映中迎风展开。'},
 {id:'438877647',u:0.818,range:[0.752,0.880],tag:'奥运遗产 · 体育地标',name:'奥林匹克体育馆',sub:'2008 奥运会羽毛球馆 · 主副馆空中连桥',meta:'校核 27.1 m · 南体育场看台',pinPos:[133.0,33,321.3],desc:'2008 年北京奥运会羽毛球比赛场馆，银灰曲面金属屋顶与主副馆架空连桥舒展大气，西侧紧邻张拉膜看台的南体育场与奥运雕塑广场。'},
 {id:'442376437',u:0.916,range:[0.880,1.000],tag:'人文收镜 · 全校回望',name:'人文楼与南轴全景',sub:'红砖拱形框架 · 开放黑花岗岩玻璃门厅',meta:'校核 23.5 m · 六跨斜梁悬挑',pinPos:[-63.5,29,347.9],desc:'旅程最后一站来到南大门东侧的人文楼，红砖框墙下斜梁支撑出通透开放的玻璃门厅。镜头缓缓升起回望平乐园全景，致敬工大校园。'}
];
const CINEMA_SPEEDS=[0.7,1.0,1.4];
const cinemaTour={
 active:false,paused:false,loop:true,u:0,duration:132,speedIdx:1,
 camPos:V(),lookPos:V(),desiredCam:V(),desiredAim:V(),entryBlend:0,jumpBoost:0,
 lookYaw:0,lookPitch:0,dragging:false,seeking:false,chapterIdx:-1,
 camCurve:null,aimCurve:null,cachedBbs:null
};
function ensureCinemaCurves(){
 if(cinemaTour.camCurve)return;
 cinemaTour.camCurve=new T.CatmullRomCurve3(CINEMA_ROUTE.map(k=>V(...k.cam)),false,'centripetal',0.5);
 cinemaTour.aimCurve=new T.CatmullRomCurve3(CINEMA_ROUTE.map(k=>V(...k.aim)),false,'centripetal',0.5);
 cinemaTour.camCurve.arcLengthDivisions=400;
 cinemaTour.aimCurve.arcLengthDivisions=400;
 cinemaTour.cachedBbs=DATA.buildings.filter(b=>b.zone!=='city'&&b.polygon?.[0]).map(b=>{
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(const [x,z] of b.polygon[0]){if(x<minX)minX=x;if(z<minZ)minZ=z;if(x>maxX)maxX=x;if(z>maxZ)maxZ=z;}
  return {bb:[minX-5,minZ-5,maxX+5,maxZ+5],h:b.h||12};
 });
 const ticks=$('cinema-ticks');
 if(ticks&&!ticks.childElementCount){
  CINEMA_CHAPTERS.forEach((ch,idx)=>{
   const dot=document.createElement('button');
   dot.type='button';dot.className='cinema-tick';
   dot.style.left=(ch.u*100).toFixed(2)+'%';
   dot.title=(idx+1)+'. '+ch.name;
   dot.setAttribute('aria-label','跳转至：'+ch.name);
   dot.addEventListener('pointerdown',e=>e.stopPropagation());
   dot.addEventListener('click',e=>{e.stopPropagation();jumpToCinemaChapter(idx);});
   ticks.append(dot);
  });
 }
}
function fmtCinemaClock(sec){
 const s=Math.max(0,Math.round(sec)),m=Math.floor(s/60);
 return String(m).padStart(2,'0')+':'+String(s-m*60).padStart(2,'0');
}
function findCinemaChapter(u){
 for(let i=0;i<CINEMA_CHAPTERS.length;i++){
  const [a,b]=CINEMA_CHAPTERS[i].range;
  if(u>=a&&(u<b||(i===CINEMA_CHAPTERS.length-1&&u<=1)))return i;
 }
 return 0;
}
function applyCinemaChapterUI(idx){
 if(idx===cinemaTour.chapterIdx)return;
 cinemaTour.chapterIdx=idx;
 const ch=CINEMA_CHAPTERS[idx];
 if(!ch)return;
 $('cinema-chapter').textContent=String(idx+1).padStart(2,'0')+' / '+CINEMA_CHAPTERS.length+' · '+ch.name;
 $('cinema-card-tag').textContent='第 '+String(idx+1).padStart(2,'0')+' 站 · '+ch.tag;
 const loc=locations.get(ch.id);
 const meta=loc?buildingMeta(loc):'';
 $('cinema-card-meta').textContent=meta||ch.meta||'校园建筑';
 $('cinema-card-title').textContent=ch.name;
 $('cinema-card-sub').textContent=ch.sub;
 $('cinema-card-desc').textContent=ch.desc;
 $('cinema-pin-name').textContent=ch.name;
 $('cinema-pin-sub').textContent=ch.tag;
 $('cinema-card').classList.remove('visible');
 requestAnimationFrame(()=>{if(cinemaTour.active)$('cinema-card').classList.add('visible');});
 const ticks=$('cinema-ticks')?.children;
 if(ticks)for(let i=0;i<ticks.length;i++)ticks[i].classList.toggle('active',i===idx);
}
function syncCinemaDockUI(){
 const pct=(cinemaTour.u*100).toFixed(2)+'%';
 $('cinema-fill').style.width=pct;
 $('cinema-thumb').style.left=pct;
 $('cinema-track-wrap').setAttribute('aria-valuenow',String(Math.round(cinemaTour.u*100)));
 const total=cinemaTour.duration/CINEMA_SPEEDS[cinemaTour.speedIdx];
 $('cinema-clock').textContent=fmtCinemaClock(cinemaTour.u*total)+' / '+fmtCinemaClock(total);
 $('cinema-toggle').textContent=cinemaTour.paused?'▶':'❚❚';
 $('cinema-toggle').setAttribute('aria-label',cinemaTour.paused?'继续游览':'暂停游览');
 $('cinema-top').classList.toggle('paused',cinemaTour.paused);
 $('cinema-speed').textContent=CINEMA_SPEEDS[cinemaTour.speedIdx].toFixed(1)+'×';
 $('cinema-loop').setAttribute('aria-pressed',String(cinemaTour.loop));
}
function sampleCinemaPose(u){
 const t=cinemaTour.camCurve.getUtoTmapping(clamp(u,0,1));
 cinemaTour.desiredCam.copy(cinemaTour.camCurve.getPoint(t));
 cinemaTour.desiredAim.copy(cinemaTour.aimCurve.getPoint(t));
 if(cinemaTour.cachedBbs){
  for(const b of cinemaTour.cachedBbs){
   if(cinemaTour.desiredCam.x>=b.bb[0]&&cinemaTour.desiredCam.x<=b.bb[2]&&cinemaTour.desiredCam.z>=b.bb[1]&&cinemaTour.desiredCam.z<=b.bb[3]){
    cinemaTour.desiredCam.y=Math.max(cinemaTour.desiredCam.y,b.h+10);
   }
  }
 }
}
const cinemaDirTmp=V(),cinemaLookTargetTmp=V(),cinemaUpAxis=V(0,1,0),cinemaRightTmp=V();
function updateCinemaTour(dt){
 const speed=CINEMA_SPEEDS[cinemaTour.speedIdx];
 if(!cinemaTour.paused&&!cinemaTour.seeking){
  let slowdown=1;
  const ch=CINEMA_CHAPTERS[findCinemaChapter(cinemaTour.u)];
  if(ch){
   const dist=(cinemaTour.u-ch.u)/0.028;
   slowdown-=0.24*Math.exp(-dist*dist);
  }
  cinemaTour.u+=(dt/cinemaTour.duration)*speed*slowdown;
  if(cinemaTour.u>=1){
   if(cinemaTour.loop){
    cinemaTour.u=0;
    sampleCinemaPose(0);
    cinemaTour.jumpBoost=1.2;
   }else{
    cinemaTour.u=1;
    cinemaTour.paused=true;
    showToast('已浏览完全校 11 大地标，可拖动进度条重温或退出',3600);
   }
  }
 }
 sampleCinemaPose(cinemaTour.u);
 cinemaTour.entryBlend=Math.min(1,cinemaTour.entryBlend+dt*0.75);
 const boost=cinemaTour.jumpBoost>0?(cinemaTour.jumpBoost=Math.max(0,cinemaTour.jumpBoost-dt),9.5):4.2;
 const alpha=1-Math.exp(-dt*(cinemaTour.entryBlend<0.98?3.6:boost));
 cinemaTour.camPos.lerp(cinemaTour.desiredCam,alpha);
 cinemaTour.lookPos.lerp(cinemaTour.desiredAim,alpha);
 if(!cinemaTour.dragging){
  const rec=Math.exp(-dt*2.4);
  cinemaTour.lookYaw*=rec;cinemaTour.lookPitch*=rec;
  if(Math.abs(cinemaTour.lookYaw)<0.0005)cinemaTour.lookYaw=0;
  if(Math.abs(cinemaTour.lookPitch)<0.0005)cinemaTour.lookPitch=0;
 }
 cinemaDirTmp.copy(cinemaTour.lookPos).sub(cinemaTour.camPos);
 if(cinemaTour.lookYaw!==0||cinemaTour.lookPitch!==0){
  cinemaDirTmp.applyAxisAngle(cinemaUpAxis,cinemaTour.lookYaw);
  cinemaRightTmp.crossVectors(cinemaDirTmp,cinemaUpAxis).normalize();
  cinemaDirTmp.applyAxisAngle(cinemaRightTmp,cinemaTour.lookPitch);
 }
 camera.up.set(0,1,0);
 camera.position.copy(cinemaTour.camPos);
 cinemaLookTargetTmp.copy(cinemaTour.camPos).add(cinemaDirTmp);
 camera.lookAt(cinemaLookTargetTmp);
 const chIdx=findCinemaChapter(cinemaTour.u);
 applyCinemaChapterUI(chIdx);
 syncCinemaDockUI();
}
function updateCinemaPin(){
 const pin=$('cinema-pin');
 if(!pin)return;
 if(!cinemaTour.active){pin.classList.remove('visible');pin.hidden=true;return;}
 const ch=CINEMA_CHAPTERS[cinemaTour.chapterIdx];
 if(!ch){pin.classList.remove('visible');return;}
 pin.hidden=false;
 projectV.set(ch.pinPos[0],ch.pinPos[1],ch.pinPos[2]).project(camera);
 if(projectV.z>1||Math.abs(projectV.x)>.92||Math.abs(projectV.y)>.88){
  pin.classList.remove('visible');return;
 }
 const xp=(projectV.x+1)*innerWidth/2,yp=(1-projectV.y)*innerHeight/2;
 const cardRect=$('cinema-card').getBoundingClientRect();
 const inCard=(xp>cardRect.left-30&&xp<cardRect.right+30&&yp>cardRect.top-10&&yp<cardRect.bottom+30);
 if(yp<78||yp>innerHeight-88||inCard){
  pin.classList.remove('visible');return;
 }
 pin.style.left=xp.toFixed(1)+'px';
 pin.style.top=yp.toFixed(1)+'px';
 pin.classList.add('visible');
}
function jumpToCinemaChapter(idx){
 ensureCinemaCurves();
 idx=clamp(idx,0,CINEMA_CHAPTERS.length-1);
 cinemaTour.u=CINEMA_CHAPTERS[idx].u;
 cinemaTour.jumpBoost=1.1;
 cinemaTour.lookYaw=0;cinemaTour.lookPitch=0;
 sampleCinemaPose(cinemaTour.u);
 applyCinemaChapterUI(idx);
 syncCinemaDockUI();
}
function stepCinemaChapter(delta){
 const cur=cinemaTour.chapterIdx>=0?cinemaTour.chapterIdx:findCinemaChapter(cinemaTour.u);
 const next=(cur+delta+CINEMA_CHAPTERS.length)%CINEMA_CHAPTERS.length;
 jumpToCinemaChapter(next);
}
function toggleCinemaPause(force){
 if(!cinemaTour.active)return;
 cinemaTour.paused=typeof force==='boolean'?force:!cinemaTour.paused;
 if(!cinemaTour.paused&&cinemaTour.u>=0.999)cinemaTour.u=0;
 syncCinemaDockUI();
}
function startCinemaTour(startIdx=0){
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 if(!controlsEnabled)return;
 if(document.pointerLockElement)document.exitPointerLock();
 if(document.body.classList.contains('clean'))toggleClean(false);
 resetMovement();travel=null;clearTarget();
 ensureCinemaCurves();
 cinemaTour.active=true;tourActive=true;
 cinemaTour.paused=false;
 cinemaTour.u=startIdx<=0?0:CINEMA_CHAPTERS[clamp(startIdx,0,CINEMA_CHAPTERS.length-1)].u;
 cinemaTour.entryBlend=0;cinemaTour.jumpBoost=0;
 cinemaTour.lookYaw=0;cinemaTour.lookPitch=0;cinemaTour.chapterIdx=-1;
 cinemaTour.camPos.copy(camera.position);
 const fwd=V();camera.getWorldDirection(fwd);
 cinemaTour.lookPos.copy(camera.position).addScaledVector(fwd,120);
 sampleCinemaPose(cinemaTour.u);
 document.body.classList.add('cinema-tour');
 $('cinema-btn')?.setAttribute('aria-pressed','true');
 for(const id of ['cinema-vignette','cinema-pin','cinema-top','cinema-card','cinema-dock'])$(id).hidden=false;
 if($('cinema-time'))$('cinema-time').textContent=$('time').textContent;
 applyCinemaChapterUI(findCinemaChapter(cinemaTour.u));
 syncCinemaDockUI();
}
function stopCinemaTour(opts={}){
 if(!cinemaTour.active)return;
 cinemaTour.active=false;tourActive=false;cinemaTour.dragging=false;cinemaTour.seeking=false;
 document.body.classList.remove('cinema-tour');
 $('cinema-btn')?.setAttribute('aria-pressed','false');
 $('cinema-card').classList.remove('visible');
 $('cinema-pin').classList.remove('visible');
 for(const id of ['cinema-vignette','cinema-pin','cinema-top','cinema-card','cinema-dock'])$(id).hidden=true;
 if(!opts.skipOrbitSync){
  mode='orbit';
  for(const k of Object.keys(modeNames))$(k).setAttribute('aria-pressed',String(k==='orbit'));
  $('mode-hint').innerHTML='<i class="dot"></i>'+modeNames.orbit;$('control-hint').innerHTML=modeHints.orbit;
  $('touch-controls').hidden=true;$('cross').hidden=true;
  if(opts.focusId&&locations.has(opts.focusId)){
   choose(opts.focusId,true);
  }else if(opts.keepCamera){
   const dir=V().copy(cinemaTour.lookPos).sub(cinemaTour.camPos);
   const r=clamp(dir.length(),50,900);
   const n=dir.clone().normalize();
   const focusY=clamp(cinemaTour.lookPos.y,1,28);
   const tPlane=Math.abs(n.y)>0.05?clamp((cinemaTour.camPos.y-focusY)/Math.max(0.05,-n.y),45,520):r;
   const focus=V().copy(cinemaTour.camPos).addScaledVector(n,tPlane);
   focus.y=clamp(focus.y,0,28);
   const off=V().copy(cinemaTour.camPos).sub(focus);
   const rad=clamp(off.length(),45,1200);
   orbit.focus.copy(focus);
   orbit.r=rad;
   orbit.phi=clamp(Math.asin(clamp(off.y/rad,-0.98,0.98)),0.18,1.52);
   orbit.theta=Math.atan2(off.x,off.z);
   travel=null;
  }
 }
 renderLabels();
}
function startTour(){startCinemaTour(0);}
function stopTour(){stopCinemaTour({keepCamera:true});}
$('cinema-btn')?.addEventListener('click',()=>cinemaTour.active?stopCinemaTour({keepCamera:true}):startCinemaTour(0));
$('start-tour')?.addEventListener('click',()=>startCinemaTour(0));
$('cinema-exit')?.addEventListener('click',()=>stopCinemaTour({keepCamera:true}));
$('cinema-toggle')?.addEventListener('click',()=>toggleCinemaPause());
$('cinema-prev')?.addEventListener('click',()=>stepCinemaChapter(-1));
$('cinema-next')?.addEventListener('click',()=>stepCinemaChapter(1));
$('cinema-speed')?.addEventListener('click',()=>{
 cinemaTour.speedIdx=(cinemaTour.speedIdx+1)%CINEMA_SPEEDS.length;syncCinemaDockUI();
});
$('cinema-loop')?.addEventListener('click',()=>{
 cinemaTour.loop=!cinemaTour.loop;syncCinemaDockUI();
 showToast(cinemaTour.loop?'已开启循环游览':'已切换为单次完整游览');
});
$('cinema-time')?.addEventListener('click',()=>{
 setTime({day:'gold',gold:'night',night:'rain',rain:'day'}[lightMode]||'day');
});
$('cinema-focus-here')?.addEventListener('click',()=>{
 const ch=CINEMA_CHAPTERS[cinemaTour.chapterIdx];
 stopCinemaTour({focusId:ch?.id});
});
{
 const wrap=$('cinema-track-wrap');
 const seekTo=value=>{
  ensureCinemaCurves();
  const u=clamp(value,0,1);
  cinemaTour.u=u;cinemaTour.jumpBoost=1.0;
  sampleCinemaPose(u);
  applyCinemaChapterUI(findCinemaChapter(u));
  syncCinemaDockUI();
 };
 const seekFromEvent=e=>{
  const rect=wrap.getBoundingClientRect();
  seekTo((e.clientX-rect.left)/Math.max(1,rect.width));
 };
 wrap?.addEventListener('keydown',e=>{
  if(!cinemaTour.active)return;
  const delta={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-15,PageUp:15}[e.key];
  if(delta===undefined&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();e.stopPropagation();
  seekTo(e.key==='Home'?0:e.key==='End'?1:cinemaTour.u+delta/cinemaTour.duration);
 });
 wrap?.addEventListener('pointerdown',e=>{
  e.preventDefault();cinemaTour.seeking=true;
  try{wrap.setPointerCapture(e.pointerId);}catch{}
  seekFromEvent(e);
 });
 wrap?.addEventListener('pointermove',e=>{if(cinemaTour.seeking)seekFromEvent(e);});
 const endSeek=e=>{if(cinemaTour.seeking){cinemaTour.seeking=false;try{wrap.releasePointerCapture(e.pointerId);}catch{}}};
 wrap?.addEventListener('pointerup',endSeek);
 wrap?.addEventListener('pointercancel',endSeek);
}
$('map-heading')?.addEventListener('click',()=>{
 headingUp=!headingUp;$('map-heading').setAttribute('aria-pressed',headingUp?'true':'false');
 try{localStorage.setItem('headingUp',headingUp?'1':'0');}catch{}
 showToast(headingUp?'小地图:视角朝上':'小地图:北朝上');updateMap();
});
if($('map-heading'))$('map-heading').setAttribute('aria-pressed',headingUp?'true':'false');
if($('invert-look')){
 $('invert-look').checked=invertLook;
 $('invert-look').addEventListener('change',e=>{invertLook=e.target.checked;try{localStorage.setItem('invertLook',invertLook?'1':'0');}catch{}});
}
$('onboarding-start')?.addEventListener('click',()=>$('onboarding').close());
$('onboarding-tour')?.addEventListener('click',()=>{$('onboarding').close();startTour();});
$('onboarding')?.addEventListener('close',()=>{try{localStorage.setItem('onboardingSeen','1');}catch{}});
function toggleClean(show){
 document.body.classList.toggle('clean',show);$('leave-clean').hidden=!show;
}
function applyLaunchLocation(url){
 const spot=url.get('spot'),view=url.get('view'),preset=url.get('camera'),time=url.get('time');
 const hasSpot=locations.has(spot),hasView=Object.hasOwn(modeNames,view),hasPreset=cameraPresets.has(preset);
 if(hasSpot)choose(spot,!hasView||view==='orbit');
 if(hasView&&view!==mode)modeControl(view);
 if(Object.hasOwn(lightSet,time))setTime(time);
 if(hasPreset)useCamera(preset);
 const tour=url.get('tour')==='1';
 if(tour)startCinemaTour(0);
 return hasSpot||hasView||hasPreset||tour;
}
const verifiedFacadeViews={"internationalfront":["1318101659",[-384.0,7.6,-431.0],[-436.0,8.2,-420.0]],"internationalcourtyard":["1318101659",[-410.0,63.0,-391.0],[-467.0,2.5,-419.8]],"mechanicallow":["1047352414",[-394.0,6.5,-341.9],[-450.5,5.98,-329.0]],"mechanicaljoin":["1047352414",[-407.6,23.0,-313.0],[-452.0,7.1,-322.0]],"bridgewestnorth":["1047352414",[-398.4,8.4,-309.3],[-434.4,4.15,-317.0]],"bridgenorthlanding":["1047352414",[-405,5.0,-368.7],[-433.8,1.75,-350.8]],"mechanicalstreet":["1047352414",[-389.8,3.4,-283.3],[-447.6,8.6,-300.5]],"mechanicalupper":["1047352414",[-409.8,11.8,-264.8],[-447.5,10.8,-295.1]],"d8entry":["442376445",[-71.6,3.55,94.1],[-58.7,4.6,81.2]],"d9west":["442376455",[-168.2,4.5,125.0],[-150.7,6.9,118.3]],"eaststreet":["east",[171.4,3.5,-289.8],[148.5,2.25,-291.8]],"d12sw":["442376457",[-67,3.6,138],[-58.7,7.2,123.6]],"d12nw":["442376457",[-71,3.8,99],[-51,9.2,110]],"d13west":["852324685",[116,3.5,-253],[140,8.4,-253]],"d14eastdoor":["852324686",[197.3,2.15,-233.0],[197.3,1.65,-226.05]],"d14nw":["852324686",[127,3.4,-237],[143,9.5,-224]],"d14front":["852324686",[116,3,-218],[137.5,7,-217.5]],"stand-front":["m-08",[155,34,115],[37,5,61]],"stand-podium":["m-08",[69,4.9,73],[46.4,3.6,61]],"stand-rear":["m-08",[10,2.5,54],[30.2,4.15,61]],"east-front":["442376449",[-248,3.4,61],[-273.4,5.5,58.8]],"east-detail":["442376449",[-258,2.4,69],[-273.4,4.2,59.5]]};
function useCamera(key){
 if(!controlsEnabled||!cameraPresets.has(key))return;
 if(cinemaTour.active)stopCinemaTour({keepCamera:true,skipOrbitSync:true});
 if(key==='teaching1-south-range'){
  modeControl('orbit');choose('543815688',false);travel=null;
  orbit.focus.set(-258,4,-278.28);orbit.r=64;orbit.phi=.31;orbit.theta=.08;
  showToast('历史考点图标在南立面中段偏东。此视角用于看整段外墙，门槛位置待核。',5500);return;
 }
 if(key==='bridgewalkstart'){
  choose('1047352414',false);modeControl('walk',true);
  placeWalker(westNorthRamp.x,westNorthRamp.z-westNorthRamp.length-1);
  yaw=Math.PI;pitch=.015;moveVelocity.set(0,0,0);return;
 }
 if(Object.hasOwn(verifiedFacadeViews,key)){
  const [id,eye,aim]=verifiedFacadeViews[key];
  modeControl('orbit');
  if(id==='m-08'||id==='442376449')clearTarget();else choose(id,false);
  travel=null;orbit.focus.set(...aim);
  const dx=eye[0]-aim[0],dy=eye[1]-aim[1],dz=eye[2]-aim[2];
  orbit.r=Math.hypot(dx,dy,dz);orbit.phi=Math.atan2(dy,Math.hypot(dx,dz));orbit.theta=Math.atan2(dx,dz);return;
 }
 if(['westclock','weststreetnorth','meallocker'].includes(key))choose('west',false);
 else if(key==='trackfence'||key==='trackfencereverse')choose('442375386',false);
 else if(key==='southbathcontext')choose('1047336482',false);
 else if(key==='dormcourts'||key==='dormfacade')choose('543940615',false);
 else if(key==='artdeck')choose('442376590',false);
 else clearTarget();
 if(key==='overview'){modeControl('orbit');resetOrbit();return;}
 if(key==='gate'){modeControl('walk',true);return;}
 if(key==='dormcourts'){modeControl('orbit');travel=null;orbit.focus.set(38,7,-318);
  const halfWidth=82;
  orbit.r=Math.max(163,12+halfWidth/(Math.tan(camera.fov*Math.PI/360)*camera.aspect));
  orbit.theta=.08;orbit.phi=1.08;return;}
 if(['science','art','ginkgo','trackfence','trackfencereverse','southbathcontext','weststreetnorth','meallocker','dormfacade'].includes(key)){
  modeControl('walk',true);
  const shot={
   dormfacade:[51,-270,30,-305,.21],
   trackfence:[135.1,33.8,146.0,18.0,.048],
   trackfencereverse:[150.1,31.4,145.87,36.1,.050],
   southbathcontext:[21.4,143.5,36.8,123.0,.075],
   weststreetnorth:[-393.7,-235.0,-404.5,-276.8,.045],
   meallocker:[-369.2,-241.9,-375.9,-244.6,-.063],
   science:[-213.9,363.0,-204.4,267,.183],
   art:[214.4,117.0,255,66,.19],
   ginkgo:[-297.5,-94.78,-111,-95.0,.019]
  }[key];
  const [x,z,atX,atZ,angle]=shot;
  placeWalker(x,z);yaw=Math.atan2(x-atX,z-atZ);pitch=angle;
  $('toast').hidden=true;
  return;
 }
 if(key==='southfootball'||key==='northfootball'){
  const field=stadiumPitches.get(key==='southfootball'?'442375389':'36945955');
  if(field){
   modeControl('orbit');travel=null;
   const target=field.world(0,50.1),eye=field.world(7.0,64.7),dx=eye[0]-target[0],dz=eye[1]-target[1];
   const horiz=Math.hypot(dx,dz),dy=2.92;
   orbit.focus.set(target[0],1.17,target[1]);orbit.r=Math.hypot(horiz,dy);
   orbit.phi=Math.atan2(dy,horiz);orbit.theta=Math.atan2(dx,dz);
  }
  return;
 }
 if(key==='sandpit'||key==='podium'||key==='northstands'){
  if(key==='northstands'){modeControl('orbit');travel=null;orbit.focus.set(4.6,2,-208.6);orbit.r=54;orbit.phi=.25;orbit.theta=1.1;return;}
  const pose=key==='sandpit'?[53.0,104.0,52.47,94.6,-.23]:[63.4,75,39.6,61.9,.16];
  modeControl('walk',true);placeWalker(pose[0],pose[1]);yaw=Math.atan2(pose[0]-pose[2],pose[1]-pose[3]);pitch=pose[4];$('toast').hidden=true;return;
 }
 if(key==='artdeck'){modeControl('orbit');travel=null;orbit.focus.set(254,7,29);orbit.r=108;orbit.phi=.76;orbit.theta=-1.58;return;}
 if(key==='fieldstands'){modeControl('orbit');travel=null;orbit.focus.set(65,2.7,65);orbit.r=81;orbit.phi=.25;orbit.theta=1.28;return;}
 if(key==='east'){
  modeControl('orbit');
  travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:{focus:V(251,13,24),r:189,theta:-1.04,phi:.28}};
  return;
 }
 if(key==='auditorium'){
  modeControl('walk',true);
  placeWalker(-158,-231.5);
  yaw=-Math.PI/2;pitch=.085;
  return;
 }
 if(key==='info'){
  modeControl('orbit');
  travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:{focus:V(-306,6,60),r:118,theta:.52,phi:.62}};
  return;
 }
 if(key==='redflags'){
  modeControl('orbit');
  travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:{focus:V(365,12,248),r:215,theta:.55,phi:.46}};
  return;
 }
 if(key==='westclock'){
  modeControl('orbit');travel=null;
  const [x,z]=locations.get('west').point;
  const narrow=camera.aspect<.94;
  orbit.focus.set(x,3.3,z+(narrow?-1.8:.15));
  const viewWidth=17.4;
  orbit.r=narrow?51:Math.max(24,viewWidth/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+3.0);
  orbit.theta=narrow?(camera.aspect<.43?-2.45:-2.25):-1.77;orbit.phi=.007;
  return;
 }
 if(key==='westbridge'){
  modeControl('orbit');
  travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:{focus:V(-415,6,-40),r:590,theta:.85,phi:.56}};
  return;
 }
 if(key==='lake'){
  modeControl('walk',true);
  const [x,z]=locations.get('567888874').point;
  placeWalker(x+16.8,z+29.0);
  yaw=Math.atan2(flySpot.x-x,flySpot.z-z);pitch=.015;
  return;
 }
 modeControl('orbit');
 const spot=locations.get(key==='stadium'?'438877647':'839812059');
 const [x,z]=spot.point;
 const plan=key==='stadium'?{focus:V(x+25,8,z-23),r:272,theta:.32,phi:.33}:{focus:V(x,14,z+7),r:139,theta:.055,phi:.241};
 travel={start:performance.now(),from:{...orbit,focus:orbit.focus.clone()},to:plan};
}
$('visit').addEventListener('click',()=>selectId&&moveTo(locations.get(selectId)));
$('clear').addEventListener('click',clearTarget);
$('settings').addEventListener('click',()=>openDialog('preferences'));$('sources').addEventListener('click',()=>openDialog('credits'));
document.querySelectorAll('dialog .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$('quality').addEventListener('change',e=>{
 if(!controlsEnabled||contextLost)return;
 setQuality(e.target.value);
 try{localStorage.setItem('bjut-quality',qualityLevel);}catch{}
});
$('sun-follow').addEventListener('click',()=>setTime('auto'));
$('sun-toggle').addEventListener('click',()=>{
 const widget=$('sun-widget');
 widget.hidden=!widget.hidden;
 $('sun-toggle').setAttribute('aria-expanded',String(!widget.hidden));
 if(!widget.hidden)$('sun-hour').focus({preventScroll:true});
});
for(const suffix of ['','-preferences']){
 $('sun-hour'+suffix).addEventListener('input',e=>{
  if(controlsEnabled)applySunHour(e.target.valueAsNumber);
 });
 $('sun-reset'+suffix).addEventListener('click',()=>setTime('day'));
}
$('light-time').addEventListener('change',e=>setTime(e.target.value));
$('time').addEventListener('click',()=>setTime({day:'gold',gold:'night',night:'rain',rain:'day'}[lightMode]));
$('hide-atlas').addEventListener('click',()=>{$('atlas').hidden=true;$('reopen').hidden=false;});
$('reopen').addEventListener('click',()=>{$('atlas').hidden=false;$('reopen').hidden=true;});
$('hide-map').addEventListener('click',()=>{
 const closed=$('mapbox').classList.toggle('collapsed');$('hide-map').textContent=closed?'+':'−';$('hide-map').setAttribute('aria-label',closed?'展开地图':'收起地图');
});
for(const [id,k] of [['landmark-tab','landmark'],['buildings-tab','buildings']])$(id).addEventListener('click',()=>{
 tab=k;for(const n of ['landmark','buildings'])$(n+'-tab').setAttribute('aria-selected',String(tab===n));$('search').value='';renderPlaces();
});
$('cat-filter').addEventListener('click',e=>{
 const category=e.target.closest('button[data-category]');
 if(!category)return;
 atlasCategory=category.dataset.category;renderPlaces();
});
$('search').addEventListener('input',renderPlaces);
$('search').addEventListener('keydown',e=>{if(e.key==='Enter')$('places').querySelector('button')?.click();});
// Paired local/OSM vertices establish the two metre-per-degree factors at DATA.origin.
function campusFootprints(){
 const [lon,lat]=DATA.origin;
 const position=([x,z])=>[Number((lon+x/85399.9).toFixed(8)),Number((lat-z/111033.92).toFixed(8))];
 function closedRing(ring,isOuter){
  const points=ring.map(position);
  const signed=ring.reduce((sum,a,i)=>{const b=ring[(i+1)%ring.length];return sum+a[0]*b[1]-b[0]*a[1];},0);
  // South-positive scene z reverses the winding in geographic coordinates.
  if((signed<0)!==isOuter)points.reverse();
  if(points[0][0]!==points.at(-1)[0]||points[0][1]!==points.at(-1)[1])points.push(points[0].slice());
  return points;
 }
 return {type:'FeatureCollection',name:'北京工业大学平乐园校区楼宇',attribution:'© OpenStreetMap contributors, ODbL 1.0；模型增补轮廓与估计值见各要素属性。',
  features:campusBuildings.map(o=>({type:'Feature',id:o.id,geometry:{type:'Polygon',coordinates:o.polygon.map((r,i)=>closedRing(r,i===0))},
   properties:{name:o.name,zone:o.zone,footprint_source:o.src,...(o.southWingLevels?{south_wing_levels:o.southWingLevels,body_height_model_m:o.bodyHeight,footprint_scope:o.courtBasis}:{}),...(o.id==='m-08'?{footprint_scope:'中央膜顶平面；两翼露天阶梯超出此轮廓',canopy_length_model_m:64.45,terrace_length_model_m:146.3}:{}),osm_way:o.osmWay||null,height_m:o.h,height_kind:o.heightKind,height_basis:o.heightBasis||'模型估高',...(o.positionOnly?{height_m:null,height_basis:'未经核实，未绘制楼体',footprint_scope:'相交候选范围；未确认独立建筑或实际围护边界',representation:'candidate-map-location'}:{}),...(o.id==='1047336482'?{height_m:null,height_basis:'未核实，不挤出独立楼体',representation:'map-location-only'}:{}),
    model_levels:o.levels||null,local_levels:o.localLevels||null,level_basis:o.levelBasis||null,osm_levels:o.osmLevels||null,references:o.references||[]}}))};
}
function downloadSceneFile(contents,name,mime){
 const url=URL.createObjectURL(new Blob([contents],{type:mime}));
 const a=document.createElement('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('footprint-export').addEventListener('click',()=>{
 downloadSceneFile(JSON.stringify(campusFootprints()),'BJUT-campus-buildings.geojson','application/geo+json');
});
$('data-export').addEventListener('click',()=>{
 const bboxJSON=JSON.stringify({license:'Open Database License (ODbL) 1.0, OpenStreetMap contributors',url:'https://www.openstreetmap.org/copyright',coordinates:'Campus tangent plane [east, south] in metres',...DATA,buildings:DATA.buildings.map(o=>o.positionOnly?{...o,h:null,heightBasis:'相交候选范围，未核实建筑与高度'}:o),context:CITY},(k,v)=>k==='bb'?undefined:v,2);
 downloadSceneFile(bboxJSON,'BJUT-campus-geodata.json','application/json');
});
let contextLost=false,frameHandle=0;
// A draw batch can span kilometres. Keep its material, but stream only visible tile ranges.
const campusStreams=[];
const viewPlanes=new T.Frustum(),viewProjection=new T.Matrix4(),tileSphere=new T.Sphere();
const streamEye=V(Infinity,0,0),streamDirection=new T.Quaternion();
let streamQuality='',streamHeight=0,streamAspect=0,streamSeason='';
const canopyDraws=new Map();
function prepareCanopyDraws(){
 for(const tile of foliageTiles.values())for(const source of tile.models){
  const key=source.geometry.uuid+source.material.uuid;
  if(!canopyDraws.has(key))canopyDraws.set(key,{sources:[],size:0});
  const group=canopyDraws.get(key);group.sources.push(source);group.size+=source.count;
  world.remove(source);
 }
 for(const group of canopyDraws.values()){
  const first=group.sources[0],mesh=new T.InstancedMesh(first.geometry,first.material,group.size);
  mesh.castShadow=first.castShadow;mesh.receiveShadow=true;mesh.customDepthMaterial=first.customDepthMaterial;
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(group.size*3),3).setUsage(T.DynamicDrawUsage);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  group.mesh=mesh;world.add(mesh);
 }
}
function compactCanopies(forceAll){
 for(const group of canopyDraws.values()){
  let dirty=!group.ready;
  for(const source of group.sources){
   tileSphere.copy(source.boundingSphere);tileSphere.radius+=65;
   const selected=source.visible&&(forceAll||viewPlanes.intersectsSphere(tileSphere));
   if(selected!==source.userData.inCanopy){source.userData.inCanopy=selected;dirty=true;}
  }
  if(!dirty)continue;
  group.ready=true;
  const mesh=group.mesh;let offset=0;
  for(const source of group.sources){
   if(!source.userData.inCanopy)continue;
   mesh.instanceMatrix.array.set(source.instanceMatrix.array,offset*16);
   mesh.instanceColor.array.set(source.instanceColor.array,offset*3);
   offset+=source.count;
  }
  mesh.count=offset;mesh.visible=offset>0;
  commitStreamBuffer(mesh.instanceMatrix,offset);commitStreamBuffer(mesh.instanceColor,offset);
 }
}
function prepareStaticStream(mesh){
 if(mesh.count<90)return;
 const source=mesh.instanceMatrix.array,colors=mesh.instanceColor?.array;
 const geo=mesh.geometry;
 if(!geo.boundingSphere)geo.computeBoundingSphere();
 const geoScale=geo.boundingSphere.radius,tiles=new Map();
 for(let i=0;i<mesh.count;i++){
  const j=i*16,x=source[j+12],y=source[j+13],z=source[j+14];
  const sx=Math.hypot(source[j],source[j+1],source[j+2]),sy=Math.hypot(source[j+4],source[j+5],source[j+6]),sz=Math.hypot(source[j+8],source[j+9],source[j+10]);
  const longest=Math.max(sx,sy,sz),middle=sx+sy+sz-longest-Math.min(sx,sy,sz);
  // Even a long thin rail can contribute a line of covered pixels.
  const width=Math.max(middle,Math.sqrt(longest*middle)*.53)*geoScale*2;
  const band=Math.ceil(Math.log2(Math.max(.03125,width)));
  const key=Math.floor(x/50)+','+Math.floor(z/50)+','+band;
  let cell=tiles.get(key);
  if(!cell){cell={center:V(),box:new T.Box3(),ids:[],width:0,radius:0,extent:0};tiles.set(key,cell);}
  cell.box.expandByPoint(tileSphere.center.set(x,y,z));cell.ids.push(i);
  cell.extent=Math.max(cell.extent,longest*(geoScale+geo.boundingSphere.center.length()));
  cell.width=Math.max(cell.width,width);
 }
 const sorted=new Float32Array(mesh.count*16),tints=colors?new Float32Array(mesh.count*3):null;
 let offset=0;
 for(const c of tiles.values()){
  c.box.getBoundingSphere(tileSphere);c.center.copy(tileSphere.center);c.radius=tileSphere.radius+c.extent;
  c.start=offset;c.count=c.ids.length;c.selected=0;
  for(const i of c.ids){
   sorted.set(source.subarray(i*16,i*16+16),offset*16);
   if(tints)tints.set(colors.subarray(i*3,i*3+3),offset*3);
   offset++;
  }
  delete c.ids;delete c.box;
 }
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor?.setUsage(T.DynamicDrawUsage);
 mesh.frustumCulled=false;
 let far=null;
 if(geo.type==='IcosahedronGeometry'&&geo.parameters.detail>=1){
  far=new T.InstancedMesh(new T.IcosahedronGeometry(geo.parameters.radius,0),mesh.material,mesh.count);
 }else if(geo.type==='CylinderGeometry'&&mesh.material===M.bark){
  const g=geo.parameters;
  far=new T.InstancedMesh(new T.CylinderGeometry(g.radiusTop,g.radiusBottom,g.height,5,1,true),mesh.material,mesh.count);
 }
 if(far){
  far.castShadow=mesh.castShadow;far.receiveShadow=mesh.receiveShadow;far.frustumCulled=false;
  far.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(tints)far.instanceColor=new T.InstancedBufferAttribute(new Float32Array(mesh.count*3),3).setUsage(T.DynamicDrawUsage);
  far.count=0;world.add(far);
 }
 campusStreams.push({mesh,far,tiles:[...tiles.values()],sorted,tints});
}
function commitStreamBuffer(attribute,count){
 if(!attribute||!count)return;
 if(attribute.clearUpdateRanges&&attribute.addUpdateRange){
  attribute.clearUpdateRanges();attribute.addUpdateRange(0,count*attribute.itemSize);
 }else if(attribute.updateRange){attribute.updateRange.offset=0;attribute.updateRange.count=count*attribute.itemSize;}
 attribute.needsUpdate=true;
}
function updateCampusStreams(forceAll=false){
 const height=renderer.domElement.height||innerHeight;
 const season=typeof seasonalScene==='undefined'?'':seasonalScene.season;
 if(!forceAll&&streamQuality===qualityLevel&&streamSeason===season&&streamHeight===height&&streamAspect===camera.aspect&&streamEye.distanceToSquared(camera.position)<1.4&&Math.abs(streamDirection.dot(camera.quaternion))>.999985)return;
 streamEye.copy(camera.position);streamDirection.copy(camera.quaternion);streamHeight=height;streamAspect=camera.aspect;streamQuality=forceAll?'':qualityLevel;streamSeason=season;
 camera.updateMatrixWorld();
 viewPlanes.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 compactCanopies(forceAll);
 const focal=height*.5/Math.tan(camera.fov*Math.PI/360),threshold=qualityLevel==='ultra'?.22:.44;
 for(const batch of campusStreams){
  let changed=false;
  for(const tile of batch.tiles){
   const distance=Math.max(1,camera.position.distanceTo(tile.center)-tile.radius);
   const pixels=tile.width*focal/distance;
   tileSphere.center.copy(tile.center);tileSphere.radius=tile.radius+Math.min(85,18+distance*.11);
   const selected=forceAll?1:!viewPlanes.intersectsSphere(tileSphere)||pixels<threshold?0:batch.far&&pixels<(qualityLevel==='ultra'?7:14)?2:1;
   if(tile.selected!==selected){tile.selected=selected;changed=true;}
  }
  if(!changed&&batch.ready)continue;
  batch.ready=true;
  let nearCount=0,farCount=0;
  for(const tile of batch.tiles){
   if(!tile.selected)continue;
   const distant=tile.selected===2,target=distant?batch.far:batch.mesh,i=distant?farCount:nearCount;
   const a=tile.start,b=a+tile.count;
   target.instanceMatrix.array.set(batch.sorted.subarray(a*16,b*16),i*16);
   if(batch.tints)target.instanceColor.array.set(batch.tints.subarray(a*3,b*3),i*3);
   if(distant)farCount+=tile.count;else nearCount+=tile.count;
  }
  batch.mesh.count=nearCount;batch.mesh.visible=nearCount>0;
  commitStreamBuffer(batch.mesh.instanceMatrix,nearCount);commitStreamBuffer(batch.mesh.instanceColor,nearCount);
  if(batch.far){batch.far.count=farCount;batch.far.visible=farCount>0;commitStreamBuffer(batch.far.instanceMatrix,farCount);commitStreamBuffer(batch.far.instanceColor,farCount);}
 }
}

function prepareStaticMeshes(){
 const protectedMeshes=new Set([...modelMeshes,...animFlags]);
 const identity=new T.Matrix4(),buckets=new Map();
 const unit=T.Object3D.prototype;
 const forwardAttributes=['position','normal','uv','color'];
 let sources=0,outputs=0;
 for(const o of world.children){
  const g=o.geometry,m=o.material;
  if(o.name||o.type!=='Mesh'||o.isInstancedMesh||o.isReflector||protectedMeshes.has(o)||!o.visible||
     o.children.length||o.customDepthMaterial||o.customDistanceMaterial||o.animations.length||
     o.onBeforeRender!==unit.onBeforeRender||o.onAfterRender!==unit.onAfterRender||
     o.onBeforeShadow!==unit.onBeforeShadow||o.onAfterShadow!==unit.onAfterShadow||
     Object.keys(o.userData).length||!o.frustumCulled||o.position.lengthSq()!==0||
     o.quaternion.x!==0||o.quaternion.y!==0||o.quaternion.z!==0||o.quaternion.w!==1||
     o.scale.x!==1||o.scale.y!==1||o.scale.z!==1||!o.matrix.equals(identity))continue;
  if(!g||g.type!=='BufferGeometry'||!g.index||g.groups.length||Object.keys(g.morphAttributes).length||
     g.drawRange.start!==0||g.drawRange.count!==Infinity||!m||Array.isArray(m)||m.transparent||
     m.transmission>0||m.isShaderMaterial||m.isRawShaderMaterial||m.wireframe||!m.depthWrite||
     m.stencilWrite||m.blending!==T.NormalBlending)continue;
  const keys=Object.keys(g.attributes).sort();
  if(!g.attributes.position||g.attributes.position.count>65535||keys.some(k=>{
   const a=g.attributes[k];
   return !forwardAttributes.includes(k)||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||
          a.array.constructor!==Float32Array||a.usage!==T.StaticDrawUsage||a.count!==g.attributes.position.count;
  }))continue;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const {center,radius}=g.boundingSphere;
  // A long avenue should not keep a group of unrelated details alive at street level.
  const cell=radius>130?450:150;
  const signature=keys.map(k=>k+':'+g.attributes[k].itemSize+':'+Number(g.attributes[k].normalized)+':'+g.attributes[k].gpuType);
  const key=[m.uuid,o.castShadow,o.receiveShadow,o.layers.mask,o.renderOrder,cell,
             Math.floor(center.x/cell),Math.floor(center.z/cell),...signature].join('/');
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(o);
 }
 function combine(list){
  if(list.length<2)return;
  const first=list[0],g=new T.BufferGeometry();
  const vertices=list.reduce((sum,o)=>sum+o.geometry.attributes.position.count,0);
  const nIndices=list.reduce((sum,o)=>sum+o.geometry.index.count,0);
  for(const [name,sample] of Object.entries(first.geometry.attributes)){
   const arr=new Float32Array(vertices*sample.itemSize);
   let offset=0;
   for(const o of list){
    const src=o.geometry.attributes[name].array;
    arr.set(src,offset);offset+=src.length;
   }
   const a=new T.BufferAttribute(arr,sample.itemSize,sample.normalized);
   if(sample.gpuType!==undefined)a.gpuType=sample.gpuType;
   g.setAttribute(name,a);
  }
  const ix=new Uint16Array(nIndices);
  let vertex=0,j=0;
  for(const o of list){
   const old=o.geometry.index;
   for(let i=0;i<old.count;i++)ix[j++]=old.getX(i)+vertex;
   vertex+=o.geometry.attributes.position.count;
  }
  g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingBox();g.computeBoundingSphere();
  const batch=new T.Mesh(g,first.material);
  batch.name='静态校园网格';batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
  batch.layers.mask=first.layers.mask;batch.renderOrder=first.renderOrder;
  batch.matrixAutoUpdate=false;batch.userData.staticBatch=true;
  // Picking targets, flags and reflectors keep their original scene objects.
  world.add(batch);
  for(const o of list)world.remove(o);
  sources+=list.length;outputs++;
 }
 for(const members of buckets.values()){
  let group=[],vertices=0;
  for(const o of members){
   const count=o.geometry.attributes.position.count;
   if(vertices+count>65535){combine(group);group=[];vertices=0;}
   group.push(o);vertices+=count;
  }
  combine(group);
 }
 return {sources,outputs};
}

// During continuous, gentle camera motion, reuse the last lit frame and its depth.
// A new view is reconstructed on the GPU. Fast moves and changes in lighting get full geometry.
const motionFrame={
 target:null,valid:false,age:0,lastFull:0,world:new T.Matrix4(),view:new T.Matrix4(),projection:new T.Matrix4(),inverse:new T.Matrix4(),
 eye:V(),rotation:new T.Quaternion(),stamp:'',enabled:true
};
const motionUniforms={
 colorMap:{value:null},depthMap:{value:null},oldInv:{value:new T.Matrix4()},oldProjection:{value:new T.Matrix4()},
 currentInv:{value:new T.Matrix4()},currentProjection:{value:new T.Matrix4()},oldToNow:{value:new T.Matrix4()},nowToOld:{value:new T.Matrix4()},
 depthLog:{value:0},sameView:{value:0}
};
const motionPass=new T.ShaderMaterial({uniforms:motionUniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 uvOut;void main(){uvOut=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uvOut;
 uniform sampler2D colorMap,depthMap;
 uniform mat4 oldInv,oldProjection,currentInv,currentProjection,oldToNow,nowToOld;
 uniform float depthLog,sameView;
 vec3 rayAt(mat4 inv,vec2 uv){vec4 ray=inv*vec4(uv*2.-1.,1.,1.);return ray.xyz/-ray.z;}
 vec2 projectTo(mat4 proj,vec3 view){vec4 v=proj*vec4(view,1.);return v.xy/v.w*.5+.5;}
 void main(){
  vec3 ray=mat3(nowToOld)*rayAt(currentInv,uvOut);
  vec2 src=projectTo(oldProjection,ray);
  if(sameView<.5){
   vec2 best=src;float bestError=1.e8;
   for(int i=0;i<3;i++){
    float z=texture2D(depthMap,src).r;
    vec3 previous;vec3 current;
    if(z>.999995){current=mat3(oldToNow)*rayAt(oldInv,src);}
    else{
     if(depthLog>0.)previous=rayAt(oldInv,src)*(exp2(z*depthLog)-1.);
     else{vec4 p=oldInv*vec4(src*2.-1.,z*2.-1.,1.);previous=p.xyz/p.w;}
     current=(oldToNow*vec4(previous,1.)).xyz;
    }
    vec2 error=uvOut-projectTo(currentProjection,current);
    float e=dot(error,error);
    if(e<bestError){best=src;bestError=e;}
    src+=clamp(error,vec2(-.015),vec2(.015));
   }
   src=best;
  }
  gl_FragColor=vec4(texture2D(colorMap,clamp(src,vec2(0.),vec2(1.))).rgb,1.);
 }`});
const motionScene=new T.Scene();
motionScene.add(new T.Mesh(new T.PlaneGeometry(2,2),motionPass));

const motionParticleScene=new T.Scene(),motionParticleProxies=new Map(),motionParticleSize=new T.Vector2();
function activeMotionParticles(){
 return seasonalScene.flakes?.visible?seasonalScene.flakes:seasonalScene.leaves?.visible?seasonalScene.leaves:null;
}
function particleProxy(source){
 let proxy=motionParticleProxies.get(source);if(proxy)return proxy;
 const original=source.material;
 const uniforms={...original.uniforms,...motionUniforms,
  particleHDR:finishUniforms.picture,particleExposure:finishUniforms.exposure,
  particleDisplay:motionUniforms.colorMap,particleViewport:{value:motionParticleSize}};
 const vertex=original.vertexShader.replace('varying float seed,spin,fade;','varying float seed,spin,fade; varying float particleEyeDepth;')
  .replace('vec4 mv=modelViewMatrix*vec4(p,1.);','vec4 mv=modelViewMatrix*vec4(p,1.); particleEyeDepth=-mv.z;');
 const fragment=original.fragmentShader.replace('   void main(){',`
 uniform sampler2D depthMap,particleHDR,particleDisplay;
 uniform mat4 oldInv,oldProjection,currentInv,currentProjection,oldToNow,nowToOld;
 uniform float depthLog,sameView,particleExposure;
 uniform vec2 particleViewport;
 varying float particleEyeDepth;
 vec3 rayAt(mat4 inv,vec2 uv){vec4 ray=inv*vec4(uv*2.-1.,1.,1.);return ray.xyz/-ray.z;}
 vec2 projectTo(mat4 proj,vec3 view){vec4 v=proj*vec4(view,1.);return v.xy/v.w*.5+.5;}
 vec2 cachedPixel(vec2 uvOut){
  vec3 ray=mat3(nowToOld)*rayAt(currentInv,uvOut);
  vec2 src=projectTo(oldProjection,ray);
  if(sameView<.5){
   vec2 best=src;float bestError=1.e8;
   for(int i=0;i<3;i++){
    float z=texture2D(depthMap,src).r;
    vec3 previous;vec3 current;
    if(z>.999995){current=mat3(oldToNow)*rayAt(oldInv,src);}
    else{
     if(depthLog>0.)previous=rayAt(oldInv,src)*(exp2(z*depthLog)-1.);
     else{vec4 p=oldInv*vec4(src*2.-1.,z*2.-1.,1.);previous=p.xyz/p.w;}
     current=(oldToNow*vec4(previous,1.)).xyz;
    }
    vec2 error=uvOut-projectTo(currentProjection,current);
    float e=dot(error,error);
    if(e<bestError){best=src;bestError=e;}
    src+=clamp(error,vec2(-.015),vec2(.015));
   }
   src=best;
  }
  return clamp(src,vec2(0.),vec2(1.));
 }
 vec3 particleDisplayColor(vec3 rgb){
  vec3 x=max(vec3(0.),rgb)*particleExposure;
  vec3 mapped=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
  return mix(mapped*12.92,1.055*pow(clamp(mapped,0.,1.),vec3(1./2.4))-.055,step(vec3(.0031308),mapped));
 }

   void main(){`)
  .replace('gl_FragColor=vec4(rgb,opacity);',`
    vec2 sampleUV=cachedPixel(gl_FragCoord.xy/particleViewport);
    float rawDepth=texture2D(depthMap,sampleUV).r;
    if(rawDepth<.999995){
     vec3 previous;
     if(depthLog>0.)previous=rayAt(oldInv,sampleUV)*(exp2(rawDepth*depthLog)-1.);
     else{
      vec4 pv=oldInv*vec4(sampleUV*2.-1.,rawDepth*2.-1.,1.);
      previous=pv.xyz/pv.w;
     }
     float front=-(oldToNow*vec4(previous,1.)).z;
     if(particleEyeDepth>front+max(.004,front*.00004))discard;
    }
    // Retain the finished background and apply the tone-mapped increment of
    // blending the original particle into the HDR colour at this pixel.
    vec3 background=texture2D(particleHDR,sampleUV).rgb;
    vec3 displayed=texture2D(particleDisplay,sampleUV).rgb;
    float vignette=1.-.065*smoothstep(.30,1.12,length((sampleUV-.5)*vec2(1.44,1.22)));
    vec3 delta=particleDisplayColor(mix(background,rgb,opacity))-particleDisplayColor(background);
    vec3 change=clamp(displayed+vignette*delta,0.,1.)-displayed;
    vec3 room=max(vec3(.0001),mix(displayed,1.-displayed,step(vec3(0.),change)));
    vec3 need=abs(change)/room;
    float alpha=clamp(max(opacity,max(need.r,max(need.g,need.b))),.04,1.);
    gl_FragColor=vec4(clamp(displayed+change/alpha,0.,1.),alpha);
`).replace('#include <colorspace_fragment>','');
 const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 proxy=new T.Points(source.geometry,mat);proxy.frustumCulled=false;proxy.matrixAutoUpdate=false;proxy.visible=false;
 motionParticleProxies.set(source,proxy);motionParticleScene.add(proxy);
 return proxy;
}
function releaseMotionParticles(){
 for(const proxy of motionParticleProxies.values()){motionParticleScene.remove(proxy);proxy.material.dispose();}
 motionParticleProxies.clear();
}
function drawMotionParticles(){
 const source=activeMotionParticles();if(!source||!finishTarget||!motionFrame.target)return;
 const proxy=particleProxy(source),clear=renderer.autoClear;
 source.updateWorldMatrix(true,false);proxy.matrix.copy(source.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
 renderer.getDrawingBufferSize(motionParticleSize);
 proxy.visible=true;renderer.autoClear=false;
 try{renderer.render(motionParticleScene,camera);}
 finally{renderer.autoClear=clear;proxy.visible=false;}
}
function captureMotionBackground(target){
 const active=activeMotionParticles();
 if(!active){renderFullCampus(target);return;}
 active.visible=false;
 try{renderFullCampus(target);}finally{active.visible=true;}
}

function releaseMotionFrame(){
 releaseMotionParticles();
 motionFrame.target?.dispose();motionFrame.target=null;motionFrame.valid=false;
 motionUniforms.colorMap.value=motionUniforms.depthMap.value=null;
}
function sceneFrameStamp(){
 return [qualityLevel,lightMode,skyUniforms.sunDir.value.y,seasonalScene.season,seasonSnow.value,mode,renderer.domElement.width,renderer.domElement.height,camera.fov,camera.aspect].join('/');
}
function canReuseFrame(now,stamp){
 const cached=motionFrame;
 if(!cached.valid||cached.stamp!==stamp||now-cached.lastFull>105||cached.age>=6||renderer.shadowMap.needsUpdate||lightMode==='rain')return false;
 const dist=cached.eye.distanceTo(camera.position),ang=2*Math.acos(Math.min(1,Math.abs(cached.rotation.dot(camera.quaternion))));
 // Above the campus, the camera can move farther before objects reveal new surfaces.
 const maxTranslation=mode==='orbit'?Math.max(.18,Math.min(11,orbit.r*.014)):Math.max(.34,Math.min(6,(camera.position.y-24)*.014));
 return (dist>.0008||ang>.00001||activeMotionParticles()!==null)&&dist<maxTranslation&&ang<.016;
}
function displayMotionFrame(same){
 const u=motionUniforms,c=motionFrame;
 u.colorMap.value=c.target.texture;u.depthMap.value=finishTarget.depthTexture;
 u.oldProjection.value.copy(c.projection);u.oldInv.value.copy(c.inverse);
 u.currentInv.value.copy(camera.projectionMatrixInverse);u.currentProjection.value.copy(camera.projectionMatrix);
 u.oldToNow.value.multiplyMatrices(camera.matrixWorldInverse,c.world);u.nowToOld.value.multiplyMatrices(c.view,camera.matrixWorld);
 u.depthLog.value=finishUniforms.logDepthRange.value;u.sameView.value=same?1:0;
 renderer.setRenderTarget(null);renderer.render(motionScene,finishCamera);drawMotionParticles();
}
function renderMotionCampus(){
 if(!controlsEnabled||qualityLevel!=='high'||!motionFrame.enabled||!supportsHDR()){motionFrame.valid=false;renderFullCampus();return;}
 camera.updateMatrixWorld();
 const now=performance.now(),stamp=sceneFrameStamp(),cache=motionFrame;
 if(canReuseFrame(now,stamp)){cache.age++;
  const fixed=camera.position.distanceToSquared(cache.eye)<1e-12&&Math.abs(camera.quaternion.dot(cache.rotation))>1-1e-12;
  displayMotionFrame(fixed);return;
 }
 const viewport=renderer.domElement;
 const width=viewport.width+2*Math.ceil(viewport.width*.012),height=viewport.height+2*Math.ceil(viewport.height*.012);
 if(!cache.target){
  cache.target=new T.WebGLRenderTarget(width,height,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 }else if(cache.target.width!==width||cache.target.height!==height)cache.target.setSize(width,height);
 // Capture a guard band around the displayed view so small rotations have valid edge pixels.
 const original=camera.projectionMatrix.clone(),invOriginal=camera.projectionMatrixInverse.clone();
 camera.projectionMatrix.elements[0]*=viewport.width/width;camera.projectionMatrix.elements[5]*=viewport.height/height;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 try{
  captureMotionBackground(cache.target);
  cache.projection.copy(camera.projectionMatrix);cache.inverse.copy(camera.projectionMatrixInverse);
 }finally{camera.projectionMatrix.copy(original);camera.projectionMatrixInverse.copy(invOriginal);}
 cache.world.copy(camera.matrixWorld);cache.view.copy(camera.matrixWorldInverse);
 cache.eye.copy(camera.position);cache.rotation.copy(camera.quaternion);cache.stamp=stamp;cache.age=0;cache.lastFull=now;cache.valid=true;
 displayMotionFrame(true);
}

function requestCampusFrame(){
 if(!frameHandle&&controlsEnabled&&!contextLost&&!document.hidden)frameHandle=requestAnimationFrame(animate);
}
function stopCampusFrame(){
 if(frameHandle)cancelAnimationFrame(frameHandle);
 frameHandle=0;
}
function showRenderRecovery(message){
 const box=$('loading'),link=document.createElement('a');
 const url=new URL(location.href);url.searchParams.set('quality','basic');
 link.href=url.href;link.textContent='以兼容画质重新打开';link.style.color='inherit';
 box.replaceChildren(document.createTextNode(message+' '),link);box.hidden=false;
}
addEventListener('resize',()=>{if(!contextLost)resizeCampus();});
document.addEventListener('visibilitychange',()=>{
 invalidateFoliageView();refreshCampusCalendar();
 if(document.hidden){stopCampusFrame();return;}
 last=performance.now();requestCampusFrame();
});
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();contextLost=true;stopCampusFrame();
 showRenderRecovery('图形设备连接中断，正在等待浏览器恢复。');
});
canvas.addEventListener('webglcontextrestored',()=>{
 contextLost=false;clearReflections();releaseFinishTarget();
 if(controlsEnabled){
  refreshCampusCalendar();setQuality(qualityLevel);environment(lightMode);shadowFraming.span=-1;
  $('loading').hidden=true;last=performance.now();requestCampusFrame();
  showToast('三维场景已恢复');
 }else{
  $('loading').textContent='正在生成校园场景…';
 }
});
function animate(t){
 frameHandle=0;
 if(contextLost||document.hidden)return;
 const dt=Math.min(.075,Math.max(0,(t-last)/1000));last=t;elapsed+=dt;
 updateCamera(dt);skyUniforms.clock.value=elapsed;lakeUniforms.time.value=elapsed;foliageWind.value=elapsed;weatherClock.value=elapsed;updateSeasonParticles(elapsed);updateTraffic(elapsed);updatePedestrians(elapsed);
 for(const flag of animFlags){
  const attr=flag.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){const x=attr.getX(i)+1.02;attr.setZ(i,(.08*Math.sin(x*4.5-elapsed*4.1)+.045*Math.sin(x*8.3+attr.getY(i)*1.4-elapsed*6.8))*x);}
  attr.needsUpdate=true;
 }
 placeShadows(camera,cinemaTour.active?cinemaTour.lookPos:(mode==='orbit'?orbit.focus:flySpot));if(!drawCampus())return;renderLabels();updateCinemaPin();updateLocalReflections(camera.position);
 if(t-lastMap>94){lastMap=t;updateMap();}
 requestCampusFrame();
}
async function init(){
 try{
  const url=new URLSearchParams(location.search);
  const motionSetting=$('smooth-motion');
  try{motionFrame.enabled=(url.get('reproject')??localStorage.getItem('bjut-reproject'))!=='0';}catch{motionFrame.enabled=url.get('reproject')!=='0';}
  motionSetting.checked=motionFrame.enabled;
  motionSetting.addEventListener('change',()=>{motionFrame.enabled=motionSetting.checked;motionFrame.valid=false;try{localStorage.setItem('bjut-reproject',motionFrame.enabled?'1':'0');}catch{}});
  const quality=initialQuality(url.get('quality'));
  setQuality(quality);$('quality').value=quality;
  await loadCampusAssets();
  upgradeSurfaces();prepareSurfaceMixing();
  buildWorld();prepareCampusSeasons(url);
  if(!Object.hasOwn(lightSet,url.get('time')))useBeijingLight();
  bakeMap();renderPlaces();
  if(innerWidth<=568){$('atlas').hidden=true;$('reopen').hidden=false;$('mapbox').classList.add('collapsed');$('hide-map').textContent='+';}
  $('coverage').textContent='平乐园校本部含西区共建模 '+campusBuildings.length+' 处楼宇与附属构筑物、'+DATA.gates.length+' 处出入口。周边纳入 '+CITY.buildings.length.toLocaleString('zh-CN')+' 个建筑轮廓。楼宇图鉴标注已识别的名称，部分附房以相邻地标描述位置。公开资料的覆盖与更新范围有限。';
  $('mode-hint').innerHTML='<i class="dot"></i>鸟瞰';$('control-hint').innerHTML=modeHints.orbit;
  controlsEnabled=true;updateCamera(.016);camera.updateMatrixWorld();
  const directedVisit=applyLaunchLocation(url);refreshCampusCalendar();
  $('loading').hidden=!contextLost;document.body.dataset.ready='true';
  try{if(!localStorage.getItem('onboardingSeen')&&!directedVisit&&$('onboarding'))$('onboarding').showModal();}catch{}
  last=performance.now();requestCampusFrame();
 }catch(e){controlsEnabled=false;showRenderRecovery('场景初始化失败。');console.error(e);}
}
requestAnimationFrame(()=>setTimeout(init,20));
