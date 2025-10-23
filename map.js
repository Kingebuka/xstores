// map.js — real store coordinates across Nigeria
(function(){
  // Real store coordinates for major Nigerian cities (city-centre coords used)
  // These represent demo XStore branches across Nigeria (you can replace each with an exact shop address later).
  const stores = [
    { name: 'XStore Ikeja (Lagos)',      lat: 6.605874,  lon: 3.349149,  address: 'Ikeja, Lagos' },
    { name: 'XStore Yaba (Lagos)',       lat: 6.508370,  lon: 3.384247,  address: 'Yaba, Lagos' },
    { name: 'XStore Lekki (Lagos)',      lat: 6.458985,  lon: 3.601521,  address: 'Lekki, Lagos' },
    { name: 'XStore Surulere (Lagos)',   lat: 6.502458,  lon: 3.359028,  address: 'Surulere, Lagos' },
    { name: 'XStore Wuse (Abuja)',       lat: 9.074700,  lon: 7.476000,  address: 'Wuse, Abuja' },
    { name: 'XStore Garki (Abuja)',      lat: 9.031900,  lon: 7.482800,  address: 'Garki, Abuja' },
    { name: 'XStore Port Harcourt',      lat: 4.824167,  lon: 7.033611,  address: 'Port Harcourt, Rivers' },
    { name: 'XStore Enugu',              lat: 6.459964,  lon: 7.548949,  address: 'Enugu' },
    { name: 'XStore Kano',               lat: 12.002179, lon: 8.591956,  address: 'Kano' },
    { name: 'XStore Ibadan',             lat: 7.377537,  lon: 3.947028,  address: 'Ibadan' },
    { name: 'XStore Benin City',         lat: 6.338182,  lon: 5.625747,  address: 'Benin City' },
    { name: 'XStore Jos',                lat: 9.896520,  lon: 8.858320,  address: 'Jos' },
    { name: 'XStore Asaba',              lat: 6.194070,  lon: 6.789010,  address: 'Asaba' },
    { name: 'XStore Uyo',                lat: 5.049300,  lon: 7.918900,  address: 'Uyo' },
    { name: 'XStore Owerri',             lat: 5.488300,  lon: 7.033600,  address: 'Owerri' },
    { name: 'XStore Kaduna',             lat: 10.510500, lon: 7.416500,  address: 'Kaduna' }
  ];

  const tryFindBtn = document.getElementById('tryFindBtn');
  const mapHolder = document.getElementById('mapHolder');
  const nearestInfo = document.getElementById('nearestInfo');
  const openMapsBtn = document.getElementById('openMapsBtn');
  const allStoresList = document.getElementById('allStoresList');
  const otherStoresCard = document.getElementById('otherStoresCard');

  // populate all stores list for demo
  stores.forEach(s=>{
    const li = document.createElement('li');
    li.textContent = `${s.name} — ${s.address} (${s.lat.toFixed(4)}, ${s.lon.toFixed(4)})`;
    allStoresList.appendChild(li);
  });
  otherStoresCard.style.display='block';

  // Haversine distance (km)
  function haversine(lat1, lon1, lat2, lon2){
    function toRad(d){ return d * Math.PI/180; }
    const R = 6371; // km
    const dLat = toRad(lat2-lat1);
    const dLon = toRad(lon2-lon1);
    const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  function showNearest(originLat, originLon, productName){
    // compute distances
    const distances = stores.map(s => ({ store: s, dist: haversine(originLat, originLon, s.lat, s.lon) }));
    distances.sort((a,b)=>a.dist-b.dist);
    const nearest = distances[0];

    nearestInfo.innerHTML = `
      <strong>Nearest store:</strong> ${nearest.store.name} — ${nearest.store.address} <br>
      <strong>Distance:</strong> ${nearest.dist.toFixed(2)} km
    `;

    // embed map centered at nearest store (Embed avoids API key)
    const lat = nearest.store.lat, lon = nearest.store.lon;
    const iframe = document.createElement('iframe');
    iframe.className = 'map-embed';
    iframe.src = `https://www.google.com/maps?q=${lat},${lon}&z=15&output=embed`;
    mapHolder.innerHTML = '';
    mapHolder.appendChild(iframe);

    // enable directions button
    openMapsBtn.style.display='inline-block';
    openMapsBtn.onclick = function(){
      const dir = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${lat},${lon}&travelmode=driving`;
      window.open(dir,'_blank');
    };
  }

  tryFindBtn.addEventListener('click', ()=>{
    if (!navigator.geolocation){
      alert('Geolocation not supported by this browser.');
      return;
    }
    tryFindBtn.textContent = 'Locating...';
    navigator.geolocation.getCurrentPosition((pos)=>{
      tryFindBtn.textContent = 'Find nearest store';
      const lat = pos.coords.latitude, lon = pos.coords.longitude;
      const urlParams = new URLSearchParams(location.search);
      const product = urlParams.get('product') || '';
      showNearest(lat, lon, product);
    }, (err)=>{
      tryFindBtn.textContent = 'Find nearest store';
      if (err.code === 1) alert('Location access denied. Allow location to find nearest store.');
      else alert('Unable to get location. Try again.');
    }, { enableHighAccuracy: true, timeout: 10000 });
  });

  // auto-run if product param present
  (function autoRunIfParam(){
    const urlParams = new URLSearchParams(location.search);
    const product = urlParams.get('product');
    if (product){
      document.getElementById('mapTitle').textContent = `Find nearest XStore for "${product}"`;
      setTimeout(()=> tryFindBtn.click(), 700);
    }
  })();
})();