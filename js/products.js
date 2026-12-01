/**
 * 在售型号。
 * model 来自素材文件名；kind 为 injector（喷油器）或 pump（喷油泵）。
 * 只有文件名写明卡特的型号才标 caterpillar。
 */
export const PRODUCTS = [
  { model: "03L130277B", kind: "injector" },
  { model: "0414720029", kind: "injector" },
  { model: "0414755014", kind: "injector" },
  { model: "0445020602", kind: "pump" },
  { model: "0445020610", kind: "pump" },
  { model: "0445025039", kind: "pump" },
  { model: "0445110012", kind: "injector" },
  { model: "0445110284", kind: "injector" },
  { model: "0445110340", kind: "injector" },
  { model: "0445110485", kind: "injector" },
  { model: "0445110520", kind: "injector" },
  { model: "0445110947", kind: "injector" },
  { model: "0445111022", kind: "injector" },
  { model: "0445118057", kind: "injector" },
  { model: "0445120091", kind: "injector" },
  { model: "0445120216", kind: "injector" },
  { model: "0445120219", kind: "injector" },
  { model: "0445120277", kind: "injector" },
  { model: "0470004015", kind: "pump" },
  { model: "095000-0140", kind: "injector" },
  { model: "0986437370", kind: "pump" },
  { model: "0986437503", kind: "pump" },
  { model: "0986437506", kind: "pump" },
  { model: "132-0202", kind: "injector" },
  { model: "16600-5X30A", kind: "injector" },
  { model: "16600-VM00D", kind: "injector" },
  { model: "166006212R", kind: "injector" },
  { model: "178-0199", kind: "injector", mark: "caterpillar" },
  { model: "1972591", kind: "injector" },
  { model: "20798683", kind: "injector" },
  { model: "21147445", kind: "injector" },
  { model: "22027808", kind: "injector" },
  { model: "222-5965", kind: "injector" },
  { model: "23670-09350", kind: "injector" },
  { model: "23670-09430", kind: "injector" },
  { model: "23670-30050", kind: "injector" },
  { model: "23670-30080", kind: "injector" },
  { model: "23670-51060", kind: "injector" },
  { model: "24290500", kind: "injector" },
  { model: "28229873", kind: "injector" },
  { model: "2882077", kind: "injector" },
  { model: "294000-1720", kind: "pump" },
  { model: "295050-1590", kind: "injector" },
  { model: "295900-0260", kind: "injector" },
  { model: "3087587", kind: "injector" },
  { model: "317-5278", kind: "injector" },
  { model: "326-4700", kind: "injector" },
  { model: "340-6996", kind: "injector", mark: "caterpillar" },
  { model: "3411764", kind: "injector" },
  { model: "387-9427", kind: "injector" },
  { model: "4914452", kind: "injector" },
  { model: "4964172", kind: "injector" },
  { model: "4P9076", kind: "injector" },
  { model: "5296723", kind: "injector" },
  { model: "5710940", kind: "injector" },
  { model: "6156-11-3300", kind: "injector" },
  { model: "6251-11-3300", kind: "injector" },
  { model: "BK2Q-9K546-AG", kind: "injector" },
  { model: "DB4429-5720", kind: "pump" },
  { model: "EJBR05001D", kind: "injector" },
  { model: "EX551001", kind: "injector" },
  { model: "GK2Q-9K546-AC", kind: "injector" },
];

/**
 * 产品图地址。文件名与型号一致，搜索和图片用的是同一个编号。
 * @param {string} model 产品型号
 * @returns {string} 相对图片路径
 */
export function imageSrc(model) {
  return `images/products/${model}.jpg?v=tech`;
}
