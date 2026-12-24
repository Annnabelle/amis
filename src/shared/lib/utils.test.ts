import { describe, expect, it } from "vitest";

import { getFileNameFromDisposition } from "shared/lib/utils";

describe("getFileNameFromDisposition", () => {
  it("читает имя из filename", () => {
    expect(getFileNameFromDisposition('attachment; filename="invoice-1.pdf"')).toBe(
      "invoice-1.pdf",
    );
  });

  it("читает имя из filename* и раскодирует его", () => {
    expect(
      getFileNameFromDisposition(
        "attachment; filename*=UTF-8''%D1%81%D1%87%D1%91%D1%82.pdf",
      ),
    ).toBe("счёт.pdf");
  });

  it("без заголовка имени нет", () => {
    expect(getFileNameFromDisposition()).toBeNull();
    expect(getFileNameFromDisposition("attachment")).toBeNull();
  });

  /** Имя уходит в атрибут download: каталоги в нём разбирать незачем. */
  it("вырезает путь из имени", () => {
    expect(
      getFileNameFromDisposition('attachment; filename="../../etc/passwd"'),
    ).toBe("passwd");
    expect(
      getFileNameFromDisposition('attachment; filename="C:\\Windows\\win.ini"'),
    ).toBe("win.ini");
  });

  it("на битой percent-кодировке имени нет", () => {
    expect(
      getFileNameFromDisposition("attachment; filename*=UTF-8''%E0%A4%A"),
    ).toBeNull();
  });

  it("имя из одних точек за имя не считается", () => {
    expect(getFileNameFromDisposition('attachment; filename=".."')).toBeNull();
    expect(getFileNameFromDisposition('attachment; filename="   "')).toBeNull();
  });
});
