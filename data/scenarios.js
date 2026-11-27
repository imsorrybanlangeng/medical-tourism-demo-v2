export const scenarios = [
  {id:'screening', service:'screening', city:'shanghai', hospital:'ruijin', shortlist:['ruijin','pumch'], nights:4, companions:1, interpretation:1, currency:'USD', title:{en:'Health screening in Shanghai',zh:'上海健康体检'}, description:{en:'Compare two university-affiliated hospitals and plan a short city stay.',zh:'对比两家大学附属医院，并规划短期城市停留。'}},
  {id:'dental', service:'dental', city:'shanghai', hospital:'tongji-dental', shortlist:['tongji-dental','ruijin'], nights:3, companions:0, interpretation:0, currency:'EUR', title:{en:'Dental care on a set budget',zh:'预算内的口腔服务'}, description:{en:'Find a dental directory profile and compare sample costs in euros.',zh:'查找口腔医院资料，并以欧元对比示例费用。'}},
  {id:'consultation', service:'oncology', city:'chengdu', hospital:'huaxi', shortlist:['huaxi','zhongshan','ruijin'], nights:5, companions:1, interpretation:2, currency:'CNY', title:{en:'Specialist consultation in Chengdu',zh:'成都专科咨询'}, description:{en:'Explore an international service listing and estimate interpretation and ground transport.',zh:'浏览国际诊疗资料，并估算口译与地面交通费用。'}},
  {id:'city-access', service:'ortho', city:'guangzhou', hospital:'sysu', shortlist:['sysu','hkuszh','ruijin'], nights:4, companions:1, interpretation:1, currency:'USD', title:{en:'Two Pearl River Delta gateways',zh:'对比珠三角门户城市'}, description:{en:'Compare transport and accommodation across Guangzhou and Shenzhen.',zh:'对比广州和深圳的交通及住宿。'}, cities:['guangzhou','shenzhen']}
];

export const tourSteps = [
  {route:'destinations', copy:'demoMap'},
  {route:'hospitals', copy:'demoHospitals'},
  {route:'costs', copy:'demoCosts'},
  {route:'planner', copy:'demoPlanner', stage:3},
  {route:'planner', copy:'demoProposal', stage:5}
];
