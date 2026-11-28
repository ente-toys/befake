'use client';
import { useState } from 'react';
import { person } from '../_lib/world';
import { useApp } from './context';
import { Avatar, Icon, IconButton, Sheet } from './ui';

const friends = [
  { id: 2, place: 'Wicker Park', x: 29, y: 45 },
  { id: 3, place: 'Lincoln Park', x: 57, y: 25 },
  { id: 1, place: 'West Loop', x: 41, y: 71 },
];

export function FriendMap() {
  const { go, back } = useApp();
  const [query, setQuery] = useState('');
  const matching = friends.filter(({ id, place }) => `${person(id).name} ${person(id).username} ${place}`.toLowerCase().includes(query.trim().toLowerCase()));
  const viewFriend = (id: number) => go({ page: 'profile', id: String(id) });
  return <Sheet title="Map" full hideTitle className="friend-map-sheet">
    <div className="friend-map">
      <div className="friend-map-canvas">
        <img className="friend-map-image" src="/map/chicago.jpg" width={1024} height={1536} alt="Street map of Chicago" draggable={false}/>
        {matching.map(({ id, x, y }) => <button className="friend-map-pin" style={{ left: `${x}%`, top: `max(110px, ${y}%)` }} key={id} aria-label={`View ${person(id).name} on the map`} onClick={() => viewFriend(id)}><Avatar id={id} size={44}/><strong>{person(id).name.split(' ')[0]}<small>Now</small></strong></button>)}
      </div>
      <header className="friend-map-header"><IconButton icon="back" label="Close map" onClick={back}/><span className="map-location-status"><Icon name="pin" size={15}/>Location off</span><span className="header-spacer"/></header>
      <section className="map-friends" aria-label="Friends on the map">
        <div className="map-sheet-handle" aria-hidden="true"/>
        <div className="search-input"><Icon name="search" size={18}/><input aria-label="Search friends on the map" placeholder="Search for friends…" value={query} onChange={e => setQuery(e.target.value)}/>{query && <IconButton icon="close" label="Clear map search" onClick={() => setQuery('')}/>}</div>
        <div className="map-friends-list">{matching.map(({ id, place }) => <button className="map-friend-row" key={id} onClick={() => viewFriend(id)}><Avatar id={id} size={40}/><span><strong>{person(id).name.split(' ')[0]}</strong><small>Now · {place}, Chicago</small></span><Icon name="right" size={18}/></button>)}{!matching.length && <p className="map-no-results">No friends found</p>}</div>
      </section>
    </div>
  </Sheet>;
}
