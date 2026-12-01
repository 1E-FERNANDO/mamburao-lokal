// Landing page photos. These are royalty-free Unsplash stock photos used as placeholders.
// To use real Mamburao photos: put your own files in /public/images and change the
// URLs below to '/images/your-photo.jpg'.
const unsplash = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=75`

// Photo shown on each category tile, keyed by category slug.
export const categoryPhotos = {
  food: unsplash('photo-1504674900247-0877df9cc836'),
  accommodation: unsplash('photo-1566073771259-6a8506099945'),
  shops: unsplash('photo-1544816155-12df9643f363'),
}

// "Mamburao at a glance" gallery.
export const galleryPhotos = [
  { id: 'beach', src: unsplash('photo-1519046904884-53103b34b206', 1200), title: 'Sun, sand & sea', caption: 'Beaches and coastlines to unwind', size: 'large' },
  { id: 'food', src: unsplash('photo-1555396273-367ea4eb4db5'), title: 'Taste the local', caption: 'Home-cooked dishes and native delicacies', size: 'tall' },
  { id: 'palm', src: unsplash('photo-1590523278191-995cbcda646b'), title: 'Island life', caption: 'Slow days under the palms', size: 'tall' },
  { id: 'sunset', src: unsplash('photo-1473116763249-2faaef81ccda'), title: 'Golden hours', caption: 'Sunsets over the shore', size: 'wide' },
  { id: 'shop', src: unsplash('photo-1544816155-12df9643f363'), title: 'Bring a piece home', caption: 'Pasalubong and local crafts', size: 'wide' },
]
