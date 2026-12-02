// Real photos of Mamburao, Occidental Mindoro from Wikimedia Commons.
// They are free to use with attribution (credit shown under the gallery).
// To use your own photos instead: put files in /public/images and replace the URLs with '/images/your-photo.jpg'.

// Photo shown on each category tile, keyed by category slug (Mamburao town scenery).
export const categoryPhotos = {
  food: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Landscape_in_Mamburao_06.tif/lossy-page1-1280px-Landscape_in_Mamburao_06.tif.jpg',
  accommodation: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Sunset_in_Mamburao_02.tif/lossy-page1-1280px-Sunset_in_Mamburao_02.tif.jpg',
  shops: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Landscape_in_Mamburao_04.tif/lossy-page1-1280px-Landscape_in_Mamburao_04.tif.jpg',
}

// "Mamburao at a glance" gallery.
export const galleryPhotos = [
  { id: 'sunset', src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Sunset_in_Mamburao_01.tif/lossy-page1-1280px-Sunset_in_Mamburao_01.tif.jpg', title: 'Sunset over Mamburao', caption: 'Golden hour in Occidental Mindoro', size: 'large', credit: 'Illinois_Roadbuff (Rogue Jr)', license: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Sunset_in_Mamburao_01.tif' },
  { id: 'mangyan', src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Mangyan_Monument%2C_Mamburao%2C_Occidental_Mindoro%2C_May_2026.jpg/1280px-Mangyan_Monument%2C_Mamburao%2C_Occidental_Mindoro%2C_May_2026.jpg', title: 'Mangyan Monument', caption: 'Honoring the Mangyan heritage of Mindoro', size: 'tall', credit: 'Ralff Nestor Nacor', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Mangyan_Monument,_Mamburao,_Occidental_Mindoro,_May_2026.jpg' },
  { id: 'liboro', src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Liboro_Park%2C_Mamburao%2C_Occidental_Mindoro%2C_May_2026_%282%29.jpg/1280px-Liboro_Park%2C_Mamburao%2C_Occidental_Mindoro%2C_May_2026_%282%29.jpg', title: 'Liboro Park', caption: 'A public park at the heart of town', size: 'tall', credit: 'Ralff Nestor Nacor', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Liboro_Park,_Mamburao,_Occidental_Mindoro,_May_2026_(2).jpg' },
  { id: 'mountains', src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Landscape_in_Mamburao_07.tif/lossy-page1-1280px-Landscape_in_Mamburao_07.tif.jpg', title: 'Town & mountains', caption: 'Mamburao with the hills behind', size: 'wide', credit: 'Illinois_Roadbuff (Rogue Jr)', license: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Landscape_in_Mamburao_07.tif' },
  { id: 'road', src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Mindoro_West_Coastal_Road_in_Mamburao_01.tif/lossy-page1-1280px-Mindoro_West_Coastal_Road_in_Mamburao_01.tif.jpg', title: 'Along the coastal road', caption: 'Everyday streets of Mamburao', size: 'wide', credit: 'Illinois_Roadbuff (Rogue Jr)', license: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Mindoro_West_Coastal_Road_in_Mamburao_01.tif' },
]

// Hero slideshow (rendered with Three.js). Larger 1920px versions of the same real photos.
const hd = (url) => url.replace('1280px', '1920px')
const byId = Object.fromEntries(galleryPhotos.map((photo) => [photo.id, photo]))
export const heroPhotos = [
  { ...byId.sunset, src: hd(byId.sunset.src), label: 'Golden hour' },
  { ...byId.mountains, src: hd(byId.mountains.src), label: 'The town' },
  { ...byId.mangyan, src: hd(byId.mangyan.src), label: 'Heritage' },
  { ...byId.liboro, src: hd(byId.liboro.src), label: 'Town plaza' },
  { ...byId.road, src: hd(byId.road.src), label: 'Daily life' },
]
