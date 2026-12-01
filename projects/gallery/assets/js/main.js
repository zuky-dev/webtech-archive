var path = "images/";
var loading = document.getElementById('loading');
var gallCont = document.getElementById('gcont');
var maxCont = document.getElementById('max');
var max = maxCont.children[0];
var gallery;
var slideshow;
var id = 0;

function minimise(elem){
    elem.classList.remove('active');
}
function show(elem){
    elem.classList.add('active');
}

function uploadInfo(id){
    maxCont.dataset.arr = id;
    //which entry will be put in
    let obj = gallery[id];

    //parent elements
    let desc = max.getElementsByClassName('description')[0],
     info = max.getElementsByClassName('genInfo')[0];

    //elements where stuff will change
    let mimg = max.getElementsByTagName('img')[0],
     mtitl = desc.getElementsByClassName('dtitle')[0],
     mauth = info.getElementsByClassName('author')[0],
     mdate = info.getElementsByClassName('date')[0],
     mkws = info.getElementsByClassName('keywords')[0],
     mdesc = desc.getElementsByClassName('desc')[0];

    mimg.src = path + obj.src;
    mimg.alt = obj.title;
    mtitl.innerHTML = obj.title;
    mauth.innerHTML = obj.author;
    mdate.innerHTML = obj.date;
    mdesc.innerHTML = obj.description;

    //delete previous keywoards
    mkws.innerHTML = '';
    let arr = new Array;
    for(let i = 0; i < obj.tags.length; i++){
        let span = document.createElement('span');
        span.className = 'tag';
        span.innerHTML = obj.tags[i];
        arr.push(span);
    }
    arr.sort().forEach(function(element){
        mkws.append(element);
    });
}

function clickHandler(id){
    uploadInfo(id);
    show(maxCont);
}
function closeBtn(){
    minimise(maxCont);
    slideEnd();
}
function change(id){
    if(id < 0){
        id = gallery.length -1;
    }
    if(id >= gallery.length){
        id = 0;
    }
    uploadInfo(id);
    max.dataset.arr = id;
}
function slideShow(id, state){
    if(state == "false"){
        maxCont.dataset.state = "true";
        slideshow = setInterval(function(){
            id++;
            if(id >= gallery.length){
                id = 0;
            }
            change(id);
        },3000);
    }else{
        slideEnd();
    }
}
function slideEnd(){
    maxCont.dataset.state = "false";
    clearInterval(slideshow);
}

function loadJSON(callback) {
    var xobj = new XMLHttpRequest();
        xobj.overrideMimeType("application/json");
    xobj.open('GET', 'js/data.json', true); // Replace 'my_data' with the path to your file
    xobj.onreadystatechange = function () {
          if (xobj.readyState == 4 && xobj.status == "200") {
            // Required use of an anonymous callback as .open will NOT return a value but simply returns undefined in asynchronous mode
            callback(xobj.responseText);
          }
    };
    xobj.send(null);
}

//setup
window.onload = function(){
    loadJSON(function(response) {
        // Parse JSON string into object
        gallery = JSON.parse(response);
        console.log(gallery);
        init(gallery);
    });
};
function init(json){
    for(let i = 0; i < json.length; i++){
        let cont = document.createElement('div');
        let img =  document.createElement('img');
        let title =  document.createElement('h2');

        cont.className = 'gitem';
        cont.dataset.arr = i;
        cont.setAttribute('onclick', 'clickHandler(parseInt(this.dataset.arr))');

        img.src = path + json[i].src;
        img.alt = json[i].title;

        title.className = 'title';
        title.innerHTML = json[i].title;

        cont.append(img);
        cont.append(title);
        gallCont.append(cont);
    }
    //hide loading element
    //minimise(loading);
}

//TODO: BUTTON PRESS