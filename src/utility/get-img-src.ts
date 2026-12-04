import { basename } from 'spaceship-survival-3/basename';

type AllowedImageExtensions = 'png';

export function getImgSrc(imgFolder: string, imgName: string, imgExtension: AllowedImageExtensions = 'png'): string {
  return `${basename}/img/${imgFolder}/${imgName}.${imgExtension}`;
}
