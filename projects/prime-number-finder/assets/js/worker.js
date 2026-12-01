var arr;                                            //Container for stringsified results, because want all heavy lifting be done by worker
var obj;                                            //Variable to hold data sended to us
var left, right;                                    //Range bounds
var toSend = 0;                                     //Checker
function wait(ms){                                  //Not the best wait function by a longshot(cpu usage will crumble), but it stops the program execution for a bit of time and synchronously which is needed
    var dt = new Date();
    while((new Date()) - dt <= ms){}
}
function isPrime (num){                             //Time complexity n^(1/2)
    if (num <= 1) {
        return false;                               //Not 0 because anything * 0 = 0, not 1 because anything = primes * 1^n
    } else if (num <= 3) {
        return true;
    } else if (num%2 === 0 || num%3 === 0) {
        return false;
    }
    let i = 5;
    while (i*i <= num) {
      if (num%i === 0 || num%(i+2) === 0) {
        return false;
      }
      i += 6;
    }
    return true;
}
function spanBuilder(i){                            //Stringify the output, so that send is faster, and main thread wont have to do heaby lifting by objectifying the result, active class is for the search, by default we want the numbers to be visible
    return '<span class="number active">' + i + '</span>';
}
onmessage = function(msg){
    obj = msg.data;                                 //Prepping variables
    arr = '';
    if(obj.type){                                   //If reverse was chosen, so display from highest to lowest
        let tmp = obj.left;                         //"swap" the values, but swap in relation to the numberline
        obj.left = 0 - obj.right;                   //so itll essentially be <-rightbound,-leftbound>
        obj.right = 0 - tmp;                        //instead of <leftbound,rightbound>
    }
    let i;
    for(let k = obj.left; k <= obj.right; k++){     //This is why i swapped it in such a way, so that i dont have to edit the for cycle
        i = Math.abs(k);                            //Just add a var thats absolute value of the incrementer
        if(isPrime(i)){
            arr += spanBuilder(i);                  //If number is prime than add itss stringified form to conta
            toSend++;                               //Increment checker
        }
        let perc = ((k * 100)/obj.right);           //How much percent has been done
        if(perc % 1 === 0 || toSend % 100 === 0){   //If the percentage is a Integer Or checker has the value of 100
            wait(1);                                //This tiniest od delays ensures that messages wont be sent in bulks, therefore making terminate function easy and realtime rendering somewhat seeable
            self.postMessage({                      //This is made so that we dont post too many small messages
                "type": "progress",                 //or one ultra big one, so either we send 1% of the total data,
                "perc": perc + '%',                 //or we send 100 entries, whichever comes first
                "arr": arr                          //Its made as a safety measure for older hardware thatmight crash
            });                                     //or freeze under bigger ranges
            arr = '';
            toSend = 0;
        }
    }
    postMessage({
        "type": "finish"                            //If were done just send that were done
    });
};