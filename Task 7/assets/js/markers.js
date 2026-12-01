var map;
var req;
var directionsDisplay;
var directionsService;
var infowindow2;
var places = [
  {
    position: { lat: 48.151859, lng: 17.073345 },
    title: "FEI STU",
    icon: "fei.png",
    panorama: "feipan.jpg",
    contact: 'Ilkovičova 3<br>812 19 Bratislava 1<br>Slovensko<br><br>48.151859 , 17.073345',
    links: '<li><a href="https://fei.stuba.sk"><i class="fas fa-home"></i></a></li>'+
            '<li><a href="https://facebook.com/FEI.STUBA"><i class="fab fa-facebook"></i></i></a></li>',
    info: "Fakulta elektrotechniky a informatiky Slovenskej technickej univerzity (skr. FEI STU) je jedna zo siedmich fakúlt Slovenskej technickej univerzity v Bratislave. Je to najstaršia technická fakulta na Slovensku zameraná na elektrotechniku, informatiku a príbuzné oblasti. Poskytuje medzinárodne uznávané univerzitné štúdium, prevádzkuje vedecký výskum a vývoj a spolupracuje s akademickými a priemyselnými partnermi doma a v zahraničí.",
    label: {
      text: "VITAJTE!",
      color: "white",
      background: "white"
    },
    labelOrigin: [25, 63],
    lb: true
  }];

function addMarker(prop, map){
  let marker = new google.maps.Marker({
    position: prop.position,
    title: prop.title,
    map: map,
    label: prop.label
  });

  if (prop.icon && prop.lb){
    marker.setIcon({
      url: 'images/' + prop.icon,
      scaledSize: new google.maps.Size(50, 50),
      labelOrigin: new google.maps.Point(prop.labelOrigin[0], prop.labelOrigin[1])
    });
  } else if (prop.icon) {
    marker.setIcon({
      url: 'images/' + prop.icon,
      scaledSize: new google.maps.Size(50, 50),
    });
  }
  if(prop.title && prop.info){
    let info;
    if (prop.panorama && prop.contact){
      info = new google.maps.InfoWindow({
        content: '<div class="minfo"><div class="panorama" style="background-image:url(images/' + prop.panorama + ')"><h1>' + prop.title + '</h1></div><address><div>' + prop.contact + '</div><ul>' + prop.links + '</ul></address><span>' + prop.info + '</span></div>',
      });
    }
    else{
      info = new google.maps.InfoWindow({
        content: '<h1>' + prop.title + '</h1><span>' + prop.info + '</span></div>',
      });
    }

    marker.addListener('click', function(){
      if(info.isOpen){
        info.close(map,marker);
      }else{
        info.open(map,marker);
      }
      info.isOpen = !info.isOpen;
      if (marker.getAnimation() !== null) {
        marker.setAnimation(null);
      } else {
        marker.setAnimation(google.maps.Animation.BOUNCE);
      }
    });
  }
}

function initMap(){
  //disable PoI
  var style =[
    {
      "stylers": [
          {
              "hue": "#ff1a00"
          },
          {
              "invert_lightness": true
          },
          {
              "saturation": -100
          },
          {
              "lightness": 33
          },
          {
              "gamma": 0.5
          }
      ]
  },
  {
      "featureType": "water",
      "elementType": "geometry",
      "stylers": [
          {
              "color": "#2D333C"
          }
      ]
  },
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [
              { visibility: "off" }
        ]
    }
  ];

  //map settings
  var mapOptions = {
    zoom: 16,
    center: places[0].position,
    disableDefaultUI: true,
    styles: style,
    zoomControl: true,
  }

  //initialize in element #map
  map = new google.maps.Map(document.getElementById("map"), mapOptions);

  var service = new google.maps.places.PlacesService(map);
  service.nearbySearch({
    location: places[0].position,
    radius: 800,
    type: ['transit_station']
  }, callback);

  //add markers
  for(var i=0;i<places.length;i++){
    addMarker(places[i],map);
  }

  //enable infowindow of 1st

  var input = document.getElementById('from');
  var searchBox = new google.maps.places.SearchBox(input);
  map.controls[google.maps.ControlPosition.TOP_LEFT].push(input);

  // Bias the SearchBox results towards current map's viewport.
  map.addListener('bounds_changed', function () {
    searchBox.setBounds(map.getBounds());
  });


  directionsService = new google.maps.DirectionsService();
  directionsDisplay = new google.maps.DirectionsRenderer();
  directionsDisplay.setMap(map);

  infowindow2 = new google.maps.InfoWindow();

  document.getElementById('searchbutt').addEventListener('click', function () {
    let dest = document.getElementById('from').value, mode = document.getElementsByName('method');
    for (let i = 0; i < mode.length; i++) {
      if (mode[i].checked) {
        mode = mode[i].dataset.mode;
        break;
      }
    }
    req = {
      origin: dest,
      destination: "FEI STU, Ilkovičova, Karlova Ves",
      travelMode: mode,
      unitSystem: google.maps.UnitSystem.METRIC,
      avoidFerries: false,
      avoidHighways: false,
      avoidTolls: false
    };

    directionsService.route(req, function (result, status) {
      if (status == 'OK') {
        directionsDisplay.setDirections(result);
        infowindow2.close(map);
        infowindow2.setContent(result.routes[0].legs[0].distance.text);
        infowindow2.setPosition(result.routes[0].legs[0].steps[result.routes[0].legs[0].steps.length - 1].end_location);
        infowindow2.open(map);
      }
    });
  });


  new google.maps.StreetViewPanorama(document.getElementById('streetviewChild'),{
                  position: places[0].position,
                  pov: {heading: 360, pitch: 5},
                  zoom: 1
                });
}




function callback(results, status) {
  if (status === google.maps.places.PlacesServiceStatus.OK) {
    for (let i = 0; i < results.length; i++) {
      let prop = {
        position: results[i].geometry.location,
        title: results[i].name,
        icon: results[i].types[0] == 'light_rail_station' ? "rail.png" : "bus.png",
        info: results[i].geometry.location.lat() + ',' + results[i].geometry.location.lng()
      };
      addMarker(prop, map);
    }
  }
}

var stw = false;
var mp = document.getElementById('map');
var sview = document.getElementById('streetview');
document.getElementById('strw').addEventListener('click', function () {
  console.log(this);
  if(stw){
    sview.classList.remove("active");
    mp.classList.add("active");
  }else{
    sview.classList.add("active");
    mp.classList.remove("active");
  }
  stw = !stw;
});