const record = (name, urls, en, zh) => ({
  name, urls, status:'sourceChecked', accessed:'2026-11-27',
  method:{en,zh},
  limitations:{en:'Public documentation can change. Confirm current services directly.',zh:'公开资料可能变化，当前服务请直接确认。'}
});

export const sources = {
  pumch:record({en:'Peking Union Medical College Hospital',zh:'北京协和医院'},[
    'https://www.pumch.cn/en/medical_care.html','https://ims.pumch.cn/guide/1.html','https://www.pumch.cn/en/new_departments.html','https://www.pumch.cn/en/new_service.html'
  ],'Checked Dongdan campus, international services, published classification and department listings.','核对东单院区、国际医疗服务、公开等级及科室名录。'),
  ruijin:record({en:'Shanghai Municipal Commission of Health',zh:'上海市卫生健康委员会'},[
    'https://english.shanghai.gov.cn/en-FindaHospital/20241014/c1033495f786489db7adbad3a62c3ecf.html'
  ],'Checked hospital, English-language service, and stated departments.','核对医院名称、英语服务及公开科室。'),
  tongji:record({en:'Shanghai municipal government',zh:'上海市人民政府'},[
    'https://english.shanghai.gov.cn/en-IntlMedicalServices/index.html','https://english.shanghai.gov.cn/en-Hospitals/index_5.html','https://kouqiang.tongji.edu.cn/'
  ],'Checked location and dental hospital listing. Specific language coverage remains unconfirmed.','核对地点和口腔医院名录，具体语言支持尚未确认。'),
  zhongshan:record({en:'Shanghai municipal government',zh:'上海市人民政府'},[
    'https://english.shanghai.gov.cn/en-IntlMedicalServices/index.html'
  ],'Checked location, international directory listing, and cited cardiovascular and liver cancer services.','核对地点、国际医疗目录及公开的心血管和肝肿瘤服务。'),
  huaxi:record({en:'West China Hospital, Sichuan University',zh:'四川大学华西医院'},[
    'https://www.wchscu.cn/details/50466.html?_wap=1','https://www.wchscu.cn/About_Us.html?_wap=1','https://www.wchscu.cn/details/51644.html','https://it-if.wchscu.cn/static/upload/files/2024/4/d5ef8c03d06f6002.pdf'
  ],'Checked Chengdu location, International Medical Center, rehabilitation and oncology department references.','核对成都地点、国际医疗中心以及康复与肿瘤科室资料。'),
  sysu:record({en:'First Affiliated Hospital, Sun Yat-sen University',zh:'中山大学附属第一医院'},[
    'https://www.fahsysu.org.cn/node/562','https://www.fahsysu.org.cn/en/basic/5852','https://www.gov.uk/government/publications/list-of-hospitals-in-china/list-of-medical-facilities-in-china'
  ],'Checked Guangzhou main campus information, general health check and orthopaedics references. The Nansha campus has a separate international center.','核对广州院本部、体检及骨科资料。南沙院区另设国际医疗中心。'),
  zoc:record({en:'Sun Yat-sen University / Zhongshan Ophthalmic Center',zh:'中山大学 / 中山眼科中心'},[
    'https://iso.sysu.edu.cn/docs/2022-12/20221216201553717028.pdf','https://ypgxkc.gzzoc.com/UploadFiles/202406/20240621184906929.pdf'
  ],'Checked ophthalmology affiliation and Guangzhou location. International service details were unavailable in the reviewed sources.','核对眼科机构隶属关系与广州地点。所查来源未提供国际服务详情。'),
  hkuszh:record({en:'The University of Hong Kong–Shenzhen Hospital',zh:'香港大学深圳医院'},[
    'https://www.hku-szh.org/xgdxszyy/yygk/yyjs/index.html','https://www.hku-szh.org/en/index.html'
  ],'Checked hospital identity, relevant centers, the published International Medical Center and the hospital’s description of its national grade.','核对医院资料、相关专科中心、公开的国际医疗中心及医院公布的等级。'),
  shanghaiAccess:record({en:'Shanghai municipal government',zh:'上海市人民政府'},[
    'https://english.shanghai.gov.cn/assets/Download/2022-ShanghaiBasicFacts.pdf'
  ],'Checked airports and high-speed rail links.','核对机场与高铁连接。'),
  beijingAccess:record({en:'Beijing municipal government',zh:'北京市人民政府'},[
    'https://english.beijing.gov.cn/livinginbeijing/transportation/beijingsubway/202412/t20241216_3966828.html','https://english.beijing.gov.cn/latest/news/202412/t20241211_3963033.html?v=jt'
  ],'Checked airports, subway and high-speed rail links.','核对机场、地铁与高铁连接。'),
  chengduAccess:record({en:'Beijing municipal government / State Council information portal',zh:'北京市人民政府 / 中国政府网'},[
    'https://english.www.gov.cn/news/202405/28/content_WS66553b19c6d0868f4e8e78e8.html','https://english.beijing.gov.cn/livinginbeijing/easyliving/202412/t20241225_3973428.html'
  ],'Cross-checked Chengdu air and rail connectivity.','交叉核对成都航空与铁路连接。'),
  guangzhouAccess:record({en:'Guangzhou Municipal Transportation Bureau',zh:'广州市交通运输局'},[
    'https://jtj.gz.gov.cn/xwdt/gzdt/content/post_10081454.html'
  ],'Checked Baiyun Airport and Guangzhou South Railway Station connectivity.','核对白云机场与广州南站衔接信息。'),
  shenzhenAccess:record({en:'Shenzhen municipal government',zh:'深圳市人民政府'},[
    'https://www.sz.gov.cn/en_szgov/travel/guide/'
  ],'Checked Shenzhen Bao’an airport and high-speed rail links.','核对深圳宝安机场与高铁连接。'),
  fx:{...record({en:'European Central Bank',zh:'欧洲中央银行'},[
    'https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2025/12/20251231.pdf'
  ],'Snapshot on 31 December 2025. One EUR = 1.1750 USD and 8.2262 CNY. USD examples are converted via EUR.','2025 年 12 月 31 日参考汇率。1 欧元等于 1.1750 美元或 8.2262 元人民币，美元示例以欧元为中间货币换算。'),
  limitations:{en:'Historical reference snapshot. Rates are not live or for transactions.',zh:'历史参考汇率，非实时或交易汇率。'}},
  geo:{...record({en:'Natural Earth v5.1.1',zh:'Natural Earth v5.1.1'},[
    'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/','https://www.naturalearthdata.com/about/terms-of-use/'
  ],'Public-domain Admin-1 features selected by CHN admin code, simplified to 0.035 degrees and rounded to three decimals.','采用公共领域一级行政区数据并按 CHN 编码筛选，以 0.035 度简化并保留三位小数。'),
  limitations:{en:'Generalized orientation map using Natural Earth’s default boundary conventions. No navigation or jurisdictional use.',zh:'简化方位地图采用 Natural Earth 默认边界惯例，仅供定位参考，不适用于导航或辖区判定。'}},
  shanghaiImaging:{...record({en:'Shanghai medical insurance bureau / Shanghai International Medical Center',zh:'上海市医疗保障局 / 上海国际医学中心'},[
    'https://www.shanghai.gov.cn/gwk/search/content/b0e74c826d424e339e1094a7ed0144c7',
    'https://simc.aioclinic.com/zh-CN/serviceGuide/price'
  ],'Cross-checked Shanghai’s anatomical-area billing scope and a private provider’s listed CNY 3,500 charge for non-contrast MRI of one area. These sources inform the scope and upper sampling bound for the China example.','核对上海按部位计费的口径，以及一家私立机构公布的单部位磁共振平扫 3,500 元收费。该资料为中国示例的范围定义及上限取值提供参照。'),
  limitations:{en:'A local historical pricing rule and one provider’s posted charge cannot establish a national range. Coverage and billing conditions vary.',zh:'地方历史价格文件和一家机构的公示收费无法确定全国区间，保障与计费条件可能不同。'}},
  prices:{name:{en:'CareAtlas',zh:'CareAtlas'},urls:[],status:'illustrative',accessed:null,method:{en:'Editorial USD scenario bands, defined per service and market without applying a single country multiplier.',zh:'按服务与市场分别设定美元演示区间，未使用统一的国家倍数。'},limitations:{en:'A Shanghai imaging example was checked for context. The modeled rows have no comparable cross-market price series, so use them only to demonstrate the interface.',zh:'已查阅上海影像收费作为参照。各市场模型缺少同口径的价格序列，仅供界面演示。'}},
  travel:{name:{en:'CareAtlas',zh:'CareAtlas'},urls:[],status:'indicative',accessed:null,method:{en:'Modeled hotel, local transport, interpretation and coordination ranges. See the budget calculator for scope.',zh:'住宿、市内交通、口译和协调费用为模型区间，范围见预算计算器。'},limitations:{en:'No dated hotel rates or transport quotations underpin these inputs. Seasonal and individual variation is excluded.',zh:'参数未引用指定日期的酒店或交通报价，未包含季节性及个体差异。'}},
  demos:{name:{en:'CareAtlas',zh:'CareAtlas'},urls:[],status:'illustrative',accessed:null,method:{en:'Fictional preferences and logistics sequences for stakeholder demonstrations.',zh:'为演示编制虚构偏好及后勤行程序列。'},limitations:{en:'No patient journeys, appointments or operating relationships are represented.',zh:'不代表真实患者行程、预约或运营合作关系。'}}
};
