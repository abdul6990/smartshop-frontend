/** Flipkart's product pictures are up to 1.5 MB. Ask for the small version, which its own lists use too. */
export const smallPicture = (url: string): string =>
  url.replace(/(flixcart\.com\/image)\/\d+\/\d+\//, '$1/312/312/');
