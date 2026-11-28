// AI-assisted - see AI-USAGE.md #8
import { lazy } from 'react';
import { useParams } from 'react-router-dom';
import NotFoundPage from './NotFoundPage.jsx';
import objects from '../../data/objects.json';
import { DetailFavouriteContext } from '../context/DetailFavouriteContext.js';

// Preserve the complete profiles, including facts and section anchors.
const profiles = Object.fromEntries(
  Object.entries(import.meta.glob('./objects/*.jsx')).map(([path, load]) => [path, lazy(load)]),
);

export default function ObjectDetailPage({ favouriteIds = [], onToggleFavourite }) {
  const { id } = useParams();
  const Profile = profiles[`./objects/${id}.jsx`];
  if (!Profile) return <NotFoundPage object />;

  const object = objects.find((item) => item.id === id);
  const favourite = object && onToggleFavourite
    ? {
        title: object.title,
        isFavourite: favouriteIds.includes(id),
        toggle: () => onToggleFavourite(id),
      }
    : null;

  return (
    <DetailFavouriteContext.Provider value={favourite}>
      <Profile />
    </DetailFavouriteContext.Provider>
  );
}