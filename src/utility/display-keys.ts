const replaces: Array<[string, string]> = [
  ['Key', ''],
  ['Arrow', ''],
  ['Numpad', 'Np'],
  ['Slash', '/'],
  ['Period', '.'],
  ['Comma', ',']
];

export function displayKeyCode(keyCode: string): string {
  replaces.forEach(([form, to]) => {
    keyCode = keyCode.replaceAll(form, to);
  });
  return keyCode;
}
