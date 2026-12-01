var pathToJS = 'js/';                                                               //Variables made for easier understanding and faster modification
var workerJS = 'worker.js';
var right = $('#right');                                                            //Input box for leftbound
var left = $('#left');                                                              //Input box for rightbound
var toLow = $('#toLow');                                                            //Checkbox if displaying from lowerst->highest(unchecked) or high->low
var reverse = false;                                                                //By default we want to show results from low->high
var realTime = $('#realTime');                                                      //Whether shou the results as they are posted from the worker
var button = $('#countPrimes');                                                     //Button to sets/terminates the worker
var bText = "Ukončiť?";                                                             //Button alternative text;
var loader = $('#loader');                                                          //Loading dots
var slider = $('#progress');                                                        //Progress bar
var result = $('#result');                                                          //Container where results are stored
var search = $('#searchNumber');                                                    //Search box
function get_browser() {                                                            //This mess returns browser name and version
    var ua=navigator.userAgent,tem,M=ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];
    if(/trident/i.test(M[1])){
        tem=/\brv[ :]+(\d+)/g.exec(ua) || [];
        return {name:'IE',version:(tem[1]||'')};
        }
    if(M[1]==='Chrome'){
        tem=ua.match(/\bOPR|Edge\/(\d+)/);
        if(tem!=null)   {return {name:'Opera', version:tem[1]};}
        }
    M=M[2]? [M[1], M[2]]: [navigator.appName, navigator.appVersion, '-?'];
    if((tem=ua.match(/version\/(\d+)/i))!=null) {M.splice(1,1,tem[1]);}
    return {
      name: M[0],
      version: M[1]
    };
 }
function setButton(){                                                               //Toggles button as worker init/ worker terminator
    let tmpText = button.text();
    $('#countPrimes').blur().toggleClass('terminate').text(bText);
    bText = tmpText;
}
function checkValid(){                                                              //2 functions need to check whether the input is correct, meaning, both are filled and left val  > right val
    if(left.val() != '' && parseInt(left.val()) <= parseInt(right.val())){
        return true;
    }else{
        return false;
    }
}
function showTable(){                                                               //2 functions use show/hide stylised result container
    $('#fullResult').toggleClass('active');
}
$('body').on('keydown', function (e) {                                              //Key intercepter
    let key = e.key;
    if (key == ' ') {                                                               //On space show/hide the results stylised container
        e.preventDefault();
        showTable();
    } else if (key == 'Tab') {                                                      //On tab selects element from the inputs, submit is a type of input
        e.preventDefault();
        if ($('.input:focus').length == 0) {
            $('.input[tabindex=1]').focus();
        }
        else {
            let tabi = parseInt($('.input:focus')[0].getAttribute('tabindex'));
            switch (tabi) {
                case 1:
                case 3:
                case 4:
                    tabi++;
                    break;
                case 2:
                    if (checkValid()) {                                             //If number inputs are correct advanced options are shown therefore we should be able to tab to them
                        tabi++;
                    } else {
                        tabi--;
                    }
                    break;
                case 5:
                    tabi = 1;
                    break;
            }
            $('.input[tabindex=' + tabi + ']').focus();
        }
    } else if (key == 'Enter' && $('.input:focus').length != 0) {
        e.preventDefault();                                                         //On enter we fire a click
        $('.input:focus').trigger('click');
    }
});
$('.numInput,#searchNumber').on('keydown', function (e) {                           //Number input key intercepter
    let key = e.key;                                                                //Because input:number/search accepts also +/- etc which we dont want
    if (isNaN(parseInt(key)) && (['Delete', 'Backspace', 'ArrowLeft', 'ArrowRight'].indexOf(key) == -1)) {
        e.preventDefault();                                                         //If key pressed want a number or one of those in array dont show it
    }
});
$('.numInput').on('input', function () {                                            //Show advanced options once nummeric input is okay
    if (checkValid()) {
        $('.correctInput').addClass('active');
    } else {
        $('.correctInput').removeClass('active');
    }
    if ($('.numInput').eq(1).val() - $('.numInput').eq(0).val() > 300000 || (window.matchMedia("screen and (max-width: 1023px)").matches && $('.numInput').eq(1).val() - $('.numInput').eq(0).val() > 30000)){
        $('#warning').addClass('active');                                           //Check range of values... if too many, that causes system overload somehow, on pcs range up to 300k numbers, on phones up to 30k numbers
    } else {
        $('#warning').removeClass('active');
    }
});
$('#searchNumber').on('input', function () {                                        //Value in search will be passed as a regex expression
    let regex = new RegExp(search.val());
    $('.number').each(function () {                                                 //If the number matches the regex, itll be displayed otherwise itll be hidden
        if (regex.test($(this).text())) {
            $(this).addClass('active');
        } else {
            $(this).removeClass('active');
        }
    });
});
$('.showTable').click(showTable);                                                   //Self explanatory I think
var worker = new Worker(pathToJS + workerJS);                                       //Worker doesnt have a function to run it just listens so we dont really need to init and destroy it everytime
worker.addEventListener('message',msgHandler);                                      //Add the ability to send messages to worker, positioned worker code at the end because if its not supported we still want the page to be functional,also previeving the page offline
function initWorker(){                                                              //Function to send info to worker, therefore initialising it to do stuff
    if(!button.hasClass('terminate') && typeof(Worker) !== "undefined"){            //If worker is supported in the browser and its not working
        setButton();                                                                //Sets the button as a action terminator
        $('.primes').removeClass('active');                                         //Hide 3 Primes
        search.val('');                                                             //Clear the searchbox, so that if big numbers it wont have to search them
        loader.addClass('active');                                                  //Show loading dots
        result.removeClass('active').empty();                                       //Hide result container
        if(realTime.is(':checked')){                                                //If we want to see posts as they come
            result.addClass('active');                                              //show the result container
            $('#fullResult').addClass('active');                                    //and show the stylised container that displays the results
        }
        if(toLow.is(':checked')){                                                   //If we want to show high->low just set the var to true
            reverse = true;
        }else {
            reverse = false;
        }
        worker.postMessage({                                                        //Lets post the data to worker so it can finally work
            "left": parseInt(left.val()),                                           //Post the leftbound value
            "right": parseInt(right.val()),                                         //Post the leftbound value
            "type": reverse                                                         //The worker can figure it out if we want to get results high->low
        });
    }
    else if(button.hasClass('terminate')){                                          //If the worker is already working terminate it and set a new one
        worker.removeEventListener('message',msgHandler);
        worker.terminate();
        loader.removeClass('active');                                               //Hide loading dots
        slider.animate({                                                            //This animation is nicer than just to blank out the progress bar
            width: 0
        },300);
        setButton();
        worker = new Worker(pathToJS + workerJS);
        worker.addEventListener('message',msgHandler);
    }
    else{                                                                           //The last option worker wont start is because its not supported
        let txt = get_browser();
        let msg = '( web_workers not supported in ' + txt.name + ' ver.' + txt.version + ' )';
        $('#errmsf').text(msg);
        $('#error').addClass('active');                                           //Its the endpoint so no intention of removing active class
    }
}
function msgHandler(msg){                                                           //Function to handle incomming messages from worker
    msg = msg.data;                                                                 //Too much of a drag to always write msg.data
    switch(msg.type){                                                               //Action done will be based on message type
        case "progress":
            result.append($(msg.arr));                                              //Add new results
            slider.css('width', msg.perc);                                          //Update the progress bar
            break;
        case "finish":
            setTimeout(function(){                                                  //UX, let the user know an action was finished, then return to normal
                slider.animate({                                                    //This animation is nicer than just to blank out the progress bar
                    width: 0
                },300);
                result.addClass('active');                                          //Show results, not the stylised container
                loader.removeClass('active');                                       //Hide loading dots
                setButton();
                let i = $('.number'),
                    inc = i.length - 1;
                $('.primes').each(function(){                                       //Show the 3 primes
                    if(inc >= 0){
                        let k = inc--;
                        if(reverse){
                            k = i.length - (inc + 2);
                        }
                        $(this).addClass('active').find('.prime').text($(i[k]).text());
                    }
                });
            },500);
            break;
    }
}
$('#countPrimes').on('click', initWorker);                                          //On click sens work to worker, no () because js fuzzyness
