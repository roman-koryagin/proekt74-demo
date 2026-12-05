export function calculatorPage({ crumbs, request }) {
  return `<div class="duct-workbench">
    <header class="duct-heading"><div class="wrap">
      ${crumbs([["Калькулятор"]])}
      <h1>Калькулятор воздуховода</h1>
      <p>Проверьте скорость, подберите сечение под высоту потолка или посчитайте расход по готовому каналу.</p>
    </div></header>
    <div class="wrap duct-layout">
      <section class="calc-grid" data-calculator aria-label="Расчёт воздуховода">
        <form class="calc-form duct-controls" id="duct-form" novalidate>
          <fieldset><legend>Что нужно найти</legend><div class="segments duct-modes">
            <label><input type="radio" name="mode" value="velocity" checked><span>Скорость</span></label>
            <label><input type="radio" name="mode" value="area"><span>Подобрать сечение</span></label>
            <label><input type="radio" name="mode" value="flow"><span>Расход</span></label>
          </div></fieldset>
          <div class="form-pair duct-flow-fields">
            <label data-calc-hide-flow>Расход воздуха<input name="flow" id="calc-flow" type="text" inputmode="decimal" value="1080" autocomplete="off"></label>
            <label>Единицы расхода<select name="unit"><option value="m3h">м³/ч</option><option value="ls">л/с</option><option value="m3s">м³/с</option></select></label>
          </div>
          <fieldset data-calc-geometry><legend>Форма канала</legend><div class="segments">
            <label><input type="radio" name="shape" value="rectangle" checked><span>Прямоугольный</span></label>
            <label><input type="radio" name="shape" value="round"><span>Круглый</span></label>
          </div></fieldset>
          <div data-calc-geometry data-calc-shape="rectangle" class="form-pair">
            <label>Внутренняя ширина, мм<input name="width" type="text" inputmode="decimal" value="500" autocomplete="off"></label>
            <label>Внутренняя высота, мм<input name="height" type="text" inputmode="decimal" value="300" autocomplete="off"></label>
          </div>
          <label data-calc-geometry data-calc-shape="round" hidden>Внутренний диаметр, мм<input name="diameter" type="text" inputmode="decimal" value="400" autocomplete="off" disabled></label>
          <label data-calc-speed hidden><span data-calc-speed-label>Скорость, м/с</span><input name="velocity" type="text" inputmode="decimal" value="2,5" autocomplete="off" disabled></label>
          <div data-calc-sizing hidden class="form-pair">
            <label>Доступная внутренняя высота, мм<input name="clearance" type="text" inputmode="decimal" value="250" autocomplete="off" disabled></label>
            <label>Шаг округления вверх, мм<input name="step" type="text" inputmode="numeric" value="10" autocomplete="off" disabled></label>
          </div>
          <p data-calc-sizing hidden class="duct-form-note">Введите высоту самого канала. Место под изоляцию и крепления оставьте отдельно.</p>
          <p id="calc-error" class="input-error" role="alert" hidden></p>
          <div class="duct-form-bottom"><button type="submit" class="button" data-main-add>Добавить к сравнению</button><a class="text-link" href="#compare-options" data-comparison-link hidden>К сравнению</a><p class="save-state" role="status" data-info></p></div>
        </form>
        <div class="calc-output duct-result" aria-labelledby="calc-result-title">
          <div class="duct-result-top"><h2 id="calc-result-title">Результат</h2><span data-duct-formula>v = Q / A</span></div>
          <div class="calc-shape" data-shape="rectangle" aria-hidden="true"><svg viewBox="0 0 330 127"></svg></div>
          <div class="calc-results" id="calc-results" aria-live="polite">
            <div class="calc-result-main"><strong id="calc-main-value">—</strong><span id="calc-main-unit"></span><p id="calc-main-label">Средняя скорость</p></div>
            <div class="calc-result-sub"><span id="calc-sub-label">Внутренняя площадь канала</span><strong id="calc-sub-value">—</strong></div>
          </div>
          <div class="duct-variants" data-sizing-results hidden>${[['Круглый','round'],['Прямоугольный','rectangle']].map(([label,key])=>`<article data-size-candidate="${key}"><h3>${label}</h3><strong data-candidate-dim>—</strong><p data-candidate-speed></p><button class="button button-outline" type="button" data-add-candidate>Добавить</button></article>`).join("")}</div>
          ${request("Обсудить результат",{service:"ventilation",type:"calculator",style:"button-outline"})}
        </div>
      </section>
      <section class="compare duct-comparison" id="compare-options" hidden><div class="section-head"><h2>Сравнение вариантов</h2><button class="text-link" type="button" data-csv>Скачать CSV</button></div><div data-rows></div><div class="actions"><button class="button" type="button" data-attach>Включить в задание</button><button class="text-link" type="button" data-reset>Очистить сравнение</button></div></section>
      <details class="duct-method"><summary>Формулы и границы расчёта</summary><p>Средняя скорость v = Q / A, расход Q = v × A, минимальная площадь A = Q / v<sub>макс</sub>. Расход переводится в м³/с. Для заданной высоты ширина равна площади, делённой на высоту. Размеры примеров округляются вверх по указанному шагу.</p><p>Это расчёт геометрии и средней скорости. Равная площадь не означает равное сопротивление. Шум, потери давления, отводы, изоляцию и ограничения площадки инженер проверяет отдельно. <a class="text-link" href="https://handbook.ashrae.org/handbooks/F25/SI/F25_Ch21/F25_Ch21_si.aspx" rel="external">Справочник ASHRAE</a></p></details>
    </div>
  </div>`;
}
