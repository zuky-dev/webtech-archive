var places = [
  {
    position: {lat:48.150993, lng:17.049919},
    title: "Ryong Gym",
    icon: "ryong.png",
    panorama: "gym.jpg",
    contact: 'Kresánkova 3<br>3841 05 Bratislava<br>Slovensko',
    links: '<li><a href="mailto:ryong.gym@gmail.com"><i class="fas fa-envelope"></i></a></li>'+
            '<li><a href="https://facebook.com/ryonggym"><i class="fab fa-facebook"></i></i></a></li>'+
            '<li><a href="https://ryong.sk"><i class="fas fa-home"></i></a></li>',
    info: "Ryong Gym je novým a konečne stálym sídlom bratislavského Taekwondo klubu ŠKP Ryong."
  },
  {
    position:{lat:51.037683, lng:-114.051956},
    title: "Scotiabank Saddledome",
    icon: "flames.png",
    panorama: "saddledome.jpg",
    contact: "555 Saddledome Rise SE<br>Calgary, AB T2G 2W1<br>Kanada",
    links: '<li><a href="https://www.facebook.com/NHLFlames/"><i class="fab fa-facebook"></i></i></a></li>'+
            '<li><a href="https://nhl.com/flames"><i class="fas fa-home"></i></a></li>',
    info: "Calgary Flames je hokejový klub NHL sídliaci v Calgary, najväčšom meste kanadskej provincie Alberta. Calgary Flames hrá v Severozápadnej divízii Západnej konferencie. Je víťaz Stanley Cupu v roku 1989. Mužstvo Flames malo pôvodne sídlo v Atlante, do kanadského Calgary sa presťahovali v roku 1980."
  },
  {
    position:{lat:37.502267, lng:127.030298},
    title: "Kukkiwon",
    icon: "wt.png",
    panorama: "kukkiwon.jpg",
    contact: "Gangnam-gu,<br>Yeoksam 1(il)-dong,<br>Teheran-ro 7-gil,32<br>Seoul<br>Južná Kórea",
    links: '<li><a href="https://www.facebook.com/WorldTaekwondo1/"><i class="fab fa-facebook"></i></i></a></li>'+
            '<li><a href="http://www.worldtaekwondo.org/"><i class="fas fa-home"></i></a></li>',
    info: "Taekwondo je pomerne nový kórejský bojový šport a bojové umenie bez použitia zbraní, zameraný najmä na sebaobranu, sebaovládanie a zdravú sebadôveru. Má zaručiť úplné využitie sily a rýchlosti ľudského tela. Charakteristická je hlavne kopacia technika."
  }];

function addMarker(prop, map){
  var marker = new google.maps.Marker({
    position: prop.position,
    title: prop.title,
    map: map,
    animation: google.maps.Animation.DROP,
  });

  if(prop.icon){
    marker.setIcon({
      url:'images/'+prop.icon,
      scaledSize: new google.maps.Size(50, 50)});
  }
  if(prop.title && prop.panorama && prop.info && prop.contact){
    var info = new google.maps.InfoWindow({
      content:'<div class="minfo"><div class="panorama" style="background-image:url(images/'+prop.panorama+')"><h1>'+prop.title+'</h1></div><address><div>'+prop.contact+'</div><ul>'+prop.links+'</ul></address><span>'+prop.info+'</span></div>',
    });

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
    zoom: 4,
    center: {lat: 48.150993, lng: 17.049919},
    disableDefaultUI: true,
    styles: style,
    zoomControl: true,
  }

  //initialize in element #map
  var map = new google.maps.Map(document.getElementById("map"), mapOptions);

  //add markers
  for(var i=0;i<places.length;i++){
    addMarker(places[i],map);
  }
}