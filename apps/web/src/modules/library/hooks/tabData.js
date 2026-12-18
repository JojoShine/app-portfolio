import { artworkUrl, libraryImageUrl } from '../../../shared/utils/image';
import { getBooks, getEvents, getHome, getLoans, getProfile } from '../services/library.service';

const homeCommunity = artworkUrl('library-home-community-ink');
const readerCard = artworkUrl('library-profile-reader-card');

export const getDefaultCatalog = () => getBooks({ sort: 'relevance' });
const cover = (book) => book?.coverUrl && libraryImageUrl(book.coverUrl);

// Each reader's tab layout owns its entries. Detail pages and searches don't reuse them.
export function createTabData(hasReader) {
  return new Map([
    ['/library', { load: getHome, images: (data) => [homeCommunity, cover(data.books[1]), cover(data.featuredBook)] }],
    ['/library/catalog', { load: getDefaultCatalog, images: (data) => data.items.slice(0, 4).map(cover) }],
    ['/library/services', { load: hasReader && getLoans, images: (data) => data.slice(0, 3).map((loan) => cover(loan.book)) }],
    ['/library/events', { load: getEvents }],
    ['/library/profile', { load: hasReader && getProfile, images: () => [readerCard] }],
  ]);
}

export async function prepareTab(entry) {
  try {
    entry.data = await entry.load();
    entry.error = '';
    entry.updatedAt = Date.now();
  } catch (error) {
    entry.error = error.message || '加载失败';
    return;
  }
  if (!entry.images) return;
  const images = entry.images(entry.data).filter(Boolean).map((src) => {
    const image = new Image();
    image.src = src;
    return image.decode();
  });
  // A slow or broken cover must not block navigation.
  await Promise.race([Promise.allSettled(images), new Promise((resolve) => setTimeout(resolve, 150))]);
}
