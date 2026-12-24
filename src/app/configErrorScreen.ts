/**
 * Экран «конфигурация не задана».
 *
 * Обычной разметкой, без React и переводов: оба слоя сами зависят от конфигурации,
 * а показать причину нужно именно тогда, когда поднять приложение нельзя.
 */
const PROBLEMS_LIST_ID = 'config-error-problems';

export const renderConfigErrorScreen = (problems: readonly string[]) => {
  const root = document.getElementById('root');

  if (!root) return;

  // Шаблон без подстановок: ниже в него добавляются только текстовые узлы.
  root.innerHTML = `
    <div style="
      min-height:100vh; display:flex; align-items:center; justify-content:center;
      padding:24px; background:#F4F3EF; color:#141A1A;
      font-family:'IBM Plex Sans','Segoe UI',system-ui,sans-serif;
    ">
      <div style="max-width:560px">
        <h1 style="font-size:20px; margin:0 0 12px">Приложение не настроено</h1>
        <p style="margin:0 0 12px; line-height:1.6">
          Файл <code>/runtime-config.js</code> не отдан сервером или не содержит
          обязательных полей:
        </p>
        <ul id="${PROBLEMS_LIST_ID}" style="margin:0 0 16px; padding-left:20px; line-height:1.6"></ul>
        <p style="margin:0; color:#52615F; line-height:1.6">
          На стенде файл отдаёт nginx из каталога окружения; локально его
          создают из <code>runtime-config.example.js</code> в корне репозитория.
        </p>
      </div>
    </div>
  `;

  const list = root.querySelector(`#${PROBLEMS_LIST_ID}`);

  /**
   * Имена полей идут через textContent, а не в разметку: приходят они из
   * window.__CONFIG__, то есть из файла окружения, и собирать из них HTML
   * незачем.
   */
  problems.forEach((problem) => {
    const item = document.createElement('li');

    item.style.margin = '4px 0';
    item.textContent = problem;
    list?.append(item);
  });
};
