import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Одноразовый токен из адреса страницы.
 *
 * Токен читается один раз и сразу убирается из адреса: иначе он остаётся в
 * истории браузера и в логах прокси, а при загрузке внешнего ресурса уходит
 * в заголовке Referer. Дальше значение живёт в памяти страницы, поэтому на
 * её работу чистка адреса не влияет.
 */
export const useUrlToken = (paramName = "token") => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tokenRef = useRef<string | null>(null);

  // Первый рендер — единственный, когда токен ещё в адресе.
  tokenRef.current ??= searchParams.get(paramName) ?? "";

  useEffect(() => {
    if (!searchParams.has(paramName)) return;

    const rest = new URLSearchParams(searchParams);
    rest.delete(paramName);

    // replace: токен не должен остаться и в истории переходов.
    setSearchParams(rest, { replace: true });
  }, [paramName, searchParams, setSearchParams]);

  return tokenRef.current;
};
