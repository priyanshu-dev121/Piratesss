import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { MediaItem } from '../models/MediaItem.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { Sponsor } from '../models/Sponsor.js';

/**
 * Checks whether any database document still references a Cloudinary public_id.
 * Prevents accidental deletion of live organisation imagery.
 */
export async function findImageReferences(
  publicId: string,
  exclude?: { resourceType: string; id: string }
): Promise<string[]> {
  if (!publicId) return [];

  const refs: string[] = [];

  const notSelf = (type: string) =>
    exclude && exclude.resourceType === type ? { _id: { $ne: exclude.id } } : {};

  const [players, mgmt, achievements, jerseys, media, news, sponsors] = await Promise.all([
    Player.countDocuments({
      $or: [
        { 'profileImage.public_id': publicId },
        { 'galleryImages.public_id': publicId },
      ],
      ...notSelf('Player'),
    }),
    ManagementMember.countDocuments({ 'profileImage.public_id': publicId, ...notSelf('Management') }),
    Achievement.countDocuments({
      $or: [
        { 'tournamentLogo.public_id': publicId },
        { 'eventImages.public_id': publicId },
      ],
      ...notSelf('Achievement'),
    }),
    Jersey.countDocuments({
      $or: [
        { 'frontImage.public_id': publicId },
        { 'backImage.public_id': publicId },
        { 'additionalImages.public_id': publicId },
      ],
      ...notSelf('Jersey'),
    }),
    MediaItem.countDocuments({ 'thumbnail.public_id': publicId, ...notSelf('Media') }),
    NewsArticle.countDocuments({ 'coverImage.public_id': publicId, ...notSelf('News') }),
    Sponsor.countDocuments({ 'logo.public_id': publicId, ...notSelf('Sponsor') }),
  ]);

  if (players > 0) refs.push(`Players (${players})`);
  if (mgmt > 0) refs.push(`Management (${mgmt})`);
  if (achievements > 0) refs.push(`Achievements (${achievements})`);
  if (jerseys > 0) refs.push(`Jerseys (${jerseys})`);
  if (media > 0) refs.push(`Media (${media})`);
  if (news > 0) refs.push(`News (${news})`);
  if (sponsors > 0) refs.push(`Sponsors (${sponsors})`);

  return refs;
}
