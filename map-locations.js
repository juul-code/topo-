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

window.attachTopoMapZoom = (svg, { zoomIn, zoomOut, reset }) => {
  let baseViewBox = svg.getAttribute("viewBox");
  let drag = null;

  const readViewBox = (value = svg.getAttribute("viewBox")) => value.trim().split(/[ ,]+/).map(Number);
  const writeViewBox = (box) => svg.setAttribute("viewBox", box.map((part) => Number(part.toFixed(2))).join(" "));
  const getScale = () => window.TOPO_MAP_DATA.height / readViewBox()[3];
  const notifyZoom = () => svg.dispatchEvent(new CustomEvent("topomapzoom", { detail: { scale: getScale() } }));
  const setBase = (value) => {
    baseViewBox = value;
    svg.setAttribute("viewBox", value);
    notifyZoom();
  };
  const screenPointToMap = (clientX, clientY, inverse = svg.getScreenCTM().inverse()) => {
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    return point.matrixTransform(inverse);
  };
  const zoom = (factor, clientX, clientY) => {
    const box = readViewBox();
    const base = readViewBox(baseViewBox);
    const focal = clientX == null
      ? { x: box[0] + box[2] / 2, y: box[1] + box[3] / 2 }
      : screenPointToMap(clientX, clientY);
    const width = Math.max(base[2] / 8, Math.min(base[2], box[2] / factor));
    const height = Math.max(base[3] / 8, Math.min(base[3], box[3] / factor));
    const relativeX = (focal.x - box[0]) / box[2];
    const relativeY = (focal.y - box[1]) / box[3];
    writeViewBox([focal.x - width * relativeX, focal.y - height * relativeY, width, height]);
    notifyZoom();
  };

  zoomIn?.addEventListener("click", () => zoom(1.5));
  zoomOut?.addEventListener("click", () => zoom(1 / 1.5));
  reset?.addEventListener("click", () => setBase(baseViewBox));
  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, event.clientX, event.clientY);
  }, { passive: false });
  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = {
      pointerId: event.pointerId,
      start: screenPointToMap(event.clientX, event.clientY),
      inverse: svg.getScreenCTM().inverse(),
      box: readViewBox(),
      moved: false
    };
    svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = screenPointToMap(event.clientX, event.clientY, drag.inverse);
    const dx = point.x - drag.start.x;
    const dy = point.y - drag.start.y;
    if (Math.hypot(dx, dy) > 3) drag.moved = true;
    if (drag.moved) writeViewBox([drag.box[0] - dx, drag.box[1] - dy, drag.box[2], drag.box[3]]);
  });
  const endDrag = (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) {
      svg.dataset.suppressMapClick = "true";
      window.setTimeout(() => delete svg.dataset.suppressMapClick, 120);
    }
    drag = null;
  };
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  return { setBase, getScale };
};
