import { POI_COLORS } from '@/theme/tokens';

export function buildLeafletHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #E6F0E2; overflow: hidden; }
    .leaflet-control-attribution { font-size: 9px !important; background: rgba(255,255,255,0.75) !important; }
    .poi-pin {
      width: 30px; height: 30px; border-radius: 9999px;
      border: 2.5px solid #FFFFFF;
      box-shadow: 0 2px 6px rgba(0,0,0,0.28);
      display: flex; align-items: center; justify-content: center;
      color: #FFFFFF; font-family: sans-serif; font-size: 13px; font-weight: 700;
    }
    .poi-pin.selected {
      width: 38px; height: 38px;
      background: #0D5931 !important;
      box-shadow: 0 0 0 8px rgba(13, 89, 49, 0.25), 0 4px 10px rgba(0,0,0,0.3);
    }
    .moment-cluster {
      position: relative;
      width: 56px;
      height: 60px;
      cursor: pointer;
    }
    .moment-back-card {
      position: absolute;
      top: 6px;
      left: 6px;
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: #FFFFFF;
      border: 2px solid #FFFFFF;
      box-shadow: 0 2px 8px rgba(0,0,0,0.34);
      overflow: hidden;
    }
    .moment-back-left { transform: rotate(-10deg) translate(-5px, -2px); z-index: 1; }
    .moment-back-right { transform: rotate(9deg) translate(5px, -1px); z-index: 2; }
    .moment-front-card {
      position: relative;
      margin: 6px auto 0;
      width: 44px;
      height: 44px;
      border-radius: 10px;
      border: 2.5px solid #FFFFFF;
      outline: 2px solid #0D5931;
      background: #E6F0E2;
      box-shadow: 0 4px 12px rgba(0,0,0,0.38);
      overflow: hidden;
      z-index: 3;
    }
    .moment-front-card img, .moment-back-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .moment-fallback {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #89B85A, #0D5931);
    }
    .moment-pointer {
      width: 0;
      height: 0;
      margin: -1px auto 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 7px solid #0D5931;
      position: relative;
      z-index: 3;
    }
    .moment-count-badge {
      position: absolute;
      top: -1px;
      right: -1px;
      min-width: 22px;
      height: 22px;
      padding: 0 5px;
      border-radius: 9999px;
      background: #0D5931;
      border: 2px solid #FFFFFF;
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 11px;
      font-weight: 800;
      line-height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.36);
      z-index: 6;
      box-sizing: border-box;
    }
    .user-puck {
      width: 18px; height: 18px; border-radius: 9999px;
      background: #0D5931; border: 3px solid #FFFFFF;
      box-shadow: 0 0 0 7px rgba(137, 184, 90, 0.45);
    }
    .route-pin {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 9px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 2px solid #0D5931;
      color: #0D5931;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
      box-shadow: 0 3px 10px rgba(0,0,0,0.28);
      transform: translate(-50%, -50%);
      cursor: pointer;
    }
    .route-pin.selected {
      background: #0D5931;
      border-color: #FFFFFF;
      color: #FFFFFF;
      box-shadow: 0 0 0 5px rgba(13, 89, 49, 0.28), 0 4px 12px rgba(0,0,0,0.34);
    }
    .route-pin svg {
      width: 12px;
      height: 12px;
      flex-shrink: 0;
    }
    .pick-pin {
      width: 22px; height: 22px; border-radius: 9999px;
      background: #FFAF42; border: 3px solid #0D5931;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      var POI_COLORS = ${JSON.stringify(POI_COLORS)};
      var POI_ICONS = { 'Património': 'P', 'Miradouro': 'V', 'Natureza': 'N', 'Apoio': 'A' };

      function escAttr(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      function post(type, payload) {
        var msg = JSON.stringify({ type: type, payload: payload });
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(msg);
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(msg, '*');
        }
      }

      if (typeof L === 'undefined') {
        document.getElementById('map').innerHTML =
          '<div style="display:flex;height:100%;align-items:center;justify-content:center;font-family:sans-serif;color:#0D5931;padding:20px;text-align:center;">Mapa indisponível sem ligação à internet.</div>';
        post('error', { message: 'Leaflet failed to load' });
        return;
      }

      var map = L.map('map', { zoomControl: false, attributionControl: true }).setView([40.662, -8.665], 12);

      var satLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, attribution: 'Esri, Earthstar Geographics' }
      );
      var satLabels = L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      );
      var streetLayer = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{y}/{x}{r}.png',
        { maxZoom: 19, attribution: 'CARTO · OSM' }
      );

      satLayer.addTo(map);
      satLabels.addTo(map);
      var currentBasemap = 'satellite';

      var routesGroup = L.layerGroup().addTo(map);
      var poisGroup = L.layerGroup().addTo(map);
      var momentsGroup = L.layerGroup().addTo(map);
      var userGroup = L.layerGroup().addTo(map);
      var userMarker = null;
      var lastState = null;

      function findClosestRouteId(containerPoint, maxDistPx) {
        if (!lastState || lastState.showRoutes === false || !lastState.routes) return null;
        var bestId = null;
        var bestDist = maxDistPx;
        for (var i = 0; i < lastState.routes.length; i++) {
          var route = lastState.routes[i];
          if (!route.coords || route.coords.length < 2) continue;
          for (var j = 0; j < route.coords.length - 1; j++) {
            var p1 = map.latLngToContainerPoint([route.coords[j].latitude, route.coords[j].longitude]);
            var p2 = map.latLngToContainerPoint([route.coords[j + 1].latitude, route.coords[j + 1].longitude]);
            var d = L.LineUtil.pointToSegmentDistance(containerPoint, p1, p2);
            if (d <= bestDist) {
              bestDist = d;
              bestId = route.id;
            }
          }
        }
        return bestId;
      }

      map.on('click', function (e) {
        if (lastState && lastState.pickMode) {
          post('pickCoord', { latitude: e.latlng.lat, longitude: e.latlng.lng });
          return;
        }
        var closestRouteId = findClosestRouteId(e.containerPoint, 28);
        if (closestRouteId) {
          post('selectRoute', { id: closestRouteId });
        } else {
          post('mapTap', {});
        }
      });

      function fitCoords(coords) {
        if (!coords || coords.length === 0) return;
        var latlngs = coords.map(function (c) { return [c.latitude, c.longitude]; });
        if (latlngs.length === 1) {
          map.setView(latlngs[0], 15, { animate: true });
        } else {
          map.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36], maxZoom: 15, animate: true });
        }
      }

      function buildClusterHtml(cluster) {
        var count = cluster.count || 1;
        var primary = cluster.primaryImageUrl
          ? '<img src="' + escAttr(cluster.primaryImageUrl) + '" onerror="this.style.display=\\'none\\'" />'
          : '<div class="moment-fallback"></div>';
        var secondary = cluster.secondaryImageUrl
          ? '<img src="' + escAttr(cluster.secondaryImageUrl) + '" onerror="this.style.display=\\'none\\'" />'
          : '<div class="moment-fallback"></div>';

        var backCards = '';
        if (count > 1) {
          backCards += '<div class="moment-back-card moment-back-left">' + secondary + '</div>';
        }
        if (count > 2) {
          backCards += '<div class="moment-back-card moment-back-right"></div>';
        }

        var badge = count > 1 ? '<div class="moment-count-badge">' + count + '</div>' : '';

        return (
          '<div class="moment-cluster">' +
            backCards +
            '<div class="moment-front-card">' + primary + '</div>' +
            badge +
            '<div class="moment-pointer"></div>' +
          '</div>'
        );
      }

      window.__momentsMap = {
        setBasemap: function (mode) {
          if (mode === currentBasemap) return;
          currentBasemap = mode;
          if (mode === 'street') {
            map.removeLayer(satLayer);
            map.removeLayer(satLabels);
            streetLayer.addTo(map);
          } else {
            map.removeLayer(streetLayer);
            satLayer.addTo(map);
            satLabels.addTo(map);
          }
        },
        zoomIn: function () { map.zoomIn(); },
        zoomOut: function () { map.zoomOut(); },
        recenter: function () {
          if (lastState && lastState.focusBoundsCoords && lastState.focusBoundsCoords.length > 0) {
            fitCoords(lastState.focusBoundsCoords);
          } else if (lastState && lastState.focusCoord) {
            map.setView([lastState.focusCoord.latitude, lastState.focusCoord.longitude], 15, { animate: true });
          } else {
            map.setView([40.662, -8.665], 12, { animate: true });
          }
        },
        setState: function (state) {
          try {
          var prev = lastState;
          lastState = state;
          routesGroup.clearLayers();
          poisGroup.clearLayers();
          momentsGroup.clearLayers();
          userGroup.clearLayers();

          if (state.showRoutes !== false && state.routes) {
            state.routes.forEach(function (route) {
              if (!route.coords || route.coords.length < 2) return;
              var latlngs = route.coords.map(function (c) { return [c.latitude, c.longitude]; });
              var isSelected = state.selectedRouteId === route.id;
              var hitArea = L.polyline(latlngs, {
                color: '#0D5931',
                weight: 36,
                opacity: 0.001,
                lineCap: 'round',
                lineJoin: 'round',
                interactive: true,
              });
              var casing = L.polyline(latlngs, {
                color: '#FFFFFF',
                weight: isSelected ? 9 : 6,
                opacity: isSelected ? 0.95 : 0.7,
              });
              var line = L.polyline(latlngs, {
                color: isSelected ? '#0D5931' : '#3E8F5B',
                weight: isSelected ? 5 : 3.5,
                opacity: isSelected ? 1 : 0.85,
              });
              var onRouteClick = function (ev) {
                L.DomEvent.stopPropagation(ev);
                post('selectRoute', { id: route.id });
              };
              hitArea.on('click', onRouteClick);
              line.on('click', onRouteClick);
              casing.on('click', onRouteClick);
              hitArea.addTo(routesGroup);
              casing.addTo(routesGroup);
              line.addTo(routesGroup);
              if (isSelected) {
                line.bringToFront();
              }
              if (state.showRouteMarkers) {
                var mid = route.coords[Math.floor(route.coords.length / 2)];
                var shortTitle = route.title && route.title.length > 18 ? route.title.slice(0, 17) + '…' : (route.title || '');
                var pinLabel = escAttr(route.distanceLabel || shortTitle);
                var routeIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/></svg>';
                var rIcon = L.divIcon({
                  className: '',
                  html: '<div class="route-pin ' + (isSelected ? 'selected' : '') + '">' + routeIconSvg + '<span>' + pinLabel + '</span></div>',
                  iconSize: [0, 0],
                  iconAnchor: [0, 0],
                });
                var rMarker = L.marker([mid.latitude, mid.longitude], {
                  icon: rIcon,
                  zIndexOffset: isSelected ? 500 : 100,
                });
                rMarker.on('click', onRouteClick);
                rMarker.addTo(routesGroup);
              }
            });
          }

          if (state.showPois !== false && state.pois) {
            state.pois.forEach(function (poi) {
              var isSel = state.selectedPoiId === poi.id;
              var bg = POI_COLORS[poi.category] || '#0D5931';
              var letter = POI_ICONS[poi.category] || '•';
              var size = isSel ? 38 : 30;
              var icon = L.divIcon({
                className: '',
                html: '<div class="poi-pin ' + (isSel ? 'selected' : '') + '" style="background:' + bg + '">' + letter + '</div>',
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
              });
              var marker = L.marker([poi.coord.latitude, poi.coord.longitude], { icon: icon });
              marker.on('click', function (ev) {
                L.DomEvent.stopPropagation(ev);
                post('selectPoi', { id: poi.id });
              });
              marker.addTo(poisGroup);
            });
          }

          if (state.momentClusters) {
            state.momentClusters.forEach(function (cluster) {
              var icon = L.divIcon({
                className: '',
                html: buildClusterHtml(cluster),
                iconSize: [56, 60],
                iconAnchor: [28, 56],
              });
              var marker = L.marker([cluster.coord.latitude, cluster.coord.longitude], { icon: icon });
              marker.on('click', function (ev) {
                L.DomEvent.stopPropagation(ev);
                var ids = (cluster.moments || []).map(function (m) { return m.id; });
                post('selectMomentCluster', { ids: ids });
              });
              marker.addTo(momentsGroup);
            });
          }

          if (state.userCoord) {
            var uLatLng = [state.userCoord.latitude, state.userCoord.longitude];
            if (userMarker) {
              userMarker.setLatLng(uLatLng);
            } else {
              var uIcon = L.divIcon({
                className: '',
                html: '<div class="user-puck"></div>',
                iconSize: [18, 18],
                iconAnchor: [9, 9],
              });
              userMarker = L.marker(uLatLng, { icon: uIcon, zIndexOffset: 900 }).addTo(map);
            }
          } else if (userMarker) {
            map.removeLayer(userMarker);
            userMarker = null;
          }

          if (state.pickedCoord) {
            var pIcon = L.divIcon({
              className: '',
              html: '<div class="pick-pin"></div>',
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            });
            L.marker([state.pickedCoord.latitude, state.pickedCoord.longitude], { icon: pIcon }).addTo(userGroup);
          }

          var focusChanged =
            !prev ||
            JSON.stringify(prev.focusBoundsCoords) !== JSON.stringify(state.focusBoundsCoords) ||
            JSON.stringify(prev.focusCoord) !== JSON.stringify(state.focusCoord) ||
            prev.selectedRouteId !== state.selectedRouteId ||
            prev.selectedPoiId !== state.selectedPoiId;

          if (focusChanged) {
            if (state.focusBoundsCoords && state.focusBoundsCoords.length > 0) {
              fitCoords(state.focusBoundsCoords);
            } else if (state.focusCoord) {
              if (prev && prev.focusCoord && !state.focusBoundsCoords) {
                map.panTo([state.focusCoord.latitude, state.focusCoord.longitude], { animate: true, duration: 0.6 });
              } else {
                map.setView([state.focusCoord.latitude, state.focusCoord.longitude], 15, { animate: true });
              }
            }
          }
          } catch (e) {}
        }
      };

      post('ready', {});
    })();
  </script>
</body>
</html>`;
}
