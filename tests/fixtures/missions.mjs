// the synthetic fixtures for Missions browser tests; 
//no live API calls
export const issTelemetry = {
  id: 25544,
  name: 'iss',
  latitude: -34.25,
  longitude: -52.19,
  altitude: 432.71,
  velocity: 27538.4,
  visibility: 'eclipsed',
  footprint: 4572.2,
  timestamp: 1795920000,
};

export const launchesResponse = {
  results: [
    {
      id: 'abc-123',
      name: 'Falcon 9 Block 5 | Cygnus CRS-2 NG-25',
      status: { name: 'Go for Launch', abbrev: 'Go' },
      launch_service_provider: { name: 'SpaceX' },
      mission: { description: 'Resupply flight to ISS.', orbit: { name: 'Low Earth Orbit' } },
      pad: { location: { name: 'Cape Canaveral SFS, FL, USA' } },
      net: '2026-11-29T15:47:23Z',
      image: 'https://images-assets.nasa.gov/test.jpg',
      url: 'https://ll.thespacedevs.com/2.2.0/launch/abc-123/',
    },
  ],
};

export const newsResponse = {
  results: [
    {
      id: 42,
      title: 'Falcon 9 set to launch Cygnus XL to ISS on CRS NG-25 mission',
      url: 'https://spaceflightnow.com/story',
      image_url: 'https://images-assets.nasa.gov/test.jpg',
      news_site: 'Spaceflight Now',
      summary: 'Liftoff from pad 40.',
      published_at: '2026-11-28T10:00:00Z',
    },
  ],
};
