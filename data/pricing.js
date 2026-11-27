export const markets = ['china','us','uk','germany','italy','singapore','uae'];
export const costRanges = {
  screening: [[130,420],[360,950],[270,720],[240,660],[190,580],[270,700],[220,650]],
  dental: [[45,145],[130,370],[95,260],[85,240],[40,175],[95,250],[85,230]],
  eye: [[40,125],[130,380],[100,280],[90,230],[75,210],[95,240],[90,255]],
  ortho: [[55,160],[180,490],[150,390],[115,315],[100,290],[125,320],[115,325]],
  rehab: [[35,105],[105,260],[80,180],[65,155],[55,145],[75,180],[65,165]],
  cardio: [[85,230],[260,690],[210,540],[160,430],[140,370],[180,460],[160,445]],
  oncology: [[75,255],[250,760],[195,575],[160,540],[150,470],[190,560],[170,510]],
  imaging: [[110,510],[450,1550],[320,970],[290,860],[245,750],[340,920],[310,880]]
};

export const rateSnapshot = {date:'2025-12-31', perEUR:{USD:1.1750, CNY:8.2262, EUR:1}};
export const currencies = Object.keys(rateSnapshot.perEUR);
export const transportPrices = {transit:[4,10], taxi:[12,30], privateCar:[45,95]};
export const lodgingFactors = {essential:.7, comfort:1, premium:1.65};
export const interpretationRange = [75,145];
export const coordinationRange = [85,175];
