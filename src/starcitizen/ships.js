// Ship stats from RSI's ship matrix (ships.json, written by `npm run import:ships`).
import SHIPS from './ships.json';

const BY_NAME = new Map(SHIPS.map((s) => [s.name, s]));

export const shipByName = (name) => BY_NAME.get(name);
export const thumbOf = (ship) => ship?.thumb && `${import.meta.env.BASE_URL}uploads/starcitizen/ships/${ship.thumb}`;
export default SHIPS;
