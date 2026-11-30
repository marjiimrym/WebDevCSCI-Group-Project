// AI-assisted - see AI-USAGE.md #8
import { useContext } from 'react';
import { DetailFavouriteContext } from '../context/DetailFavouriteContext.js';
import FavouriteButton from './FavouriteButton.jsx';

// The heart on an object's detail page. Reads the open object from context.
export default function DetailFavourite() {
  const favourite = useContext(DetailFavouriteContext);
  if (!favourite) return null;

  return (
    <div className="object-favourite">
      <FavouriteButton
        isFavourite={favourite.isFavourite}
        onToggleFavorite={favourite.toggle}
        objectTitle={favourite.title}
      />
    </div>
  );
}