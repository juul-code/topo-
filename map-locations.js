window.TOPO_MAP_DATA = (() => {
  const width = 1043;
  const height = 681;
  const latitudeBands = [0, .062, .124, .186, .248, .31, .372, .434, .4958, .5571, .6176, .6769, .7346, .7903, .8435, .8936, .9394, .9761, 1];
  const longitudeBands = [1, .9986, .9954, .99, .9822, .973, .96, .9427, .9216, .8962, .8679, .835, .7986, .7597, .7186, .6732, .6213, .5722, .5322];
  const europeanCountries = [
    "België", "Denemarken", "Duitsland", "Finland", "Frankrijk", "Griekenland",
    "Italië", "Nederland", "Noorwegen", "Oostenrijk", "Polen", "Portugal",
    "Rusland", "Spanje", "Turkije", "Oekraïne", "Verenigd Koninkrijk", "Zweden",
    "Zwitserland"
  ];
  const locations = [
    ["Afghanistan", "Kabul", 34.53, 69.17],
    ["Argentinië", "Buenos Aires", -34.61, -58.38],
    ["Australië", "Canberra", -35.28, 149.13],
    ["België", "Brussel", 50.85, 4.35],
    ["Brazilië", "Brasília", -15.78, -47.93],
    ["Canada", "Ottawa", 45.42, -75.70],
    ["China", "Beijing", 39.90, 116.41],
    ["Colombia", "Bogotá", 4.61, -74.08],
    ["Denemarken", "Kopenhagen", 55.68, 12.57],
    ["Duitsland", "Berlijn", 52.52, 13.40],
    ["Egypte", "Caïro", 30.05, 31.25],
    ["Finland", "Helsinki", 60.17, 24.94],
    ["Frankrijk", "Parijs", 48.86, 2.35],
    ["Griekenland", "Athene", 37.98, 23.73],
    ["India", "New Delhi", 28.61, 77.21],
    ["Indonesië", "Jakarta", -6.18, 106.83],
    ["Italië", "Rome", 41.89, 12.51],
    ["Japan", "Tokio", 35.68, 139.69],
    ["Kenia", "Nairobi", -1.29, 36.82],
    ["Marokko", "Rabat", 34.02, -6.83],
    ["Mexico", "Mexico-Stad", 19.43, -99.13],
    ["Nederland", "Amsterdam", 52.37, 4.89],
    ["Nieuw-Zeeland", "Wellington", -41.29, 174.78],
    ["Noorwegen", "Oslo", 59.91, 10.75],
    ["Oostenrijk", "Wenen", 48.21, 16.37],
    ["Polen", "Warschau", 52.23, 21.01],
    ["Portugal", "Lissabon", 38.72, -9.14],
    ["Rusland", "Moskou", 55.75, 37.62],
    ["Saoedi-Arabië", "Riyad", 24.71, 46.68],
    ["Spanje", "Madrid", 40.42, -3.70],
    ["Suriname", "Paramaribo", 5.85, -55.20],
    ["Turkije", "Ankara", 39.93, 32.85],
    ["Oekraïne", "Kyiv", 50.45, 30.52],
    ["Verenigd Koninkrijk", "Londen", 51.51, -0.13],
    ["Verenigde Staten", "Washington D.C.", 38.90, -77.04],
    ["Zuid-Afrika", "Pretoria", -25.74, 28.19],
    ["Zweden", "Stockholm", 59.33, 18.06],
    ["Zwitserland", "Bern", 46.95, 7.45]
  ].map(([country, place, latitude, longitude]) => {
    const band = Math.min(18, Math.abs(latitude) / 5);
    const lowerBand = Math.floor(band);
    const upperBand = Math.min(18, lowerBand + 1);
    const fraction = band - lowerBand;
    const yFactor = latitudeBands[lowerBand] + (latitudeBands[upperBand] - latitudeBands[lowerBand]) * fraction;
    const xFactor = longitudeBands[lowerBand] + (longitudeBands[upperBand] - longitudeBands[lowerBand]) * fraction;
    return {
      country,
      place,
      latitude,
      longitude,
      x: width / 2 + longitude * (width / 360) * xFactor,
      y: height / 2 - Math.sign(latitude) * yFactor * (height / 2)
    };
  });
  return { width, height, europeanCountries, locations };
})();

