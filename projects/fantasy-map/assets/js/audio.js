$(".markercont").mouseenter(function(){
    $(this).find('.audio')[0].play();
});
$(".markercont").mouseleave(function(){
    var audio = $(this).find('.audio')[0];
    audio.pause();
    audio.currentTime=0;
});