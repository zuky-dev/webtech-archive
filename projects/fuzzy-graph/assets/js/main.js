var eSrcObj = {
    url : 'http://vmzakova.fei.stuba.sk/sse/sse.php',
    source: undefined,
    max : 360,
    counter : 0
};
var graph = $('#graph').get(0);
var state = false;
var template = {
    traces: [{
        y: [],
        mode: 'lines',
        line: {
            width: 2,
            color: 'red',
            shape: 'spline',
            },
        name: "Sin(x)"
        },
        {
        y: [],
        mode: 'lines',
        line: {
            width: 2,
            color: 'blue',
            shape: 'spline'
            },
        name: "Cos(x)"
    }],
    layout: {
        plot_bgcolor: 'rgba(0,0,0,0)',
        paper_bgcolor: 'rgba(0,0,0,0)',
        showlegend: false,
        xaxis: {
            zeroline: true,
            showgrid: false,
            showticklabels: true,
            fixedrange: true,
            dtick: 10,
            title: 'Uhol',
            rangemode: 'nonnegative',
            range: [0, 1],
            autorange: true,
            },
        yaxis: {
            title: 'Hodnota',
            fixedrange: true,
            range: [-1.3, 1.3],
            zerolinecolor: '#181818'
            },
        font: {
            family: 'Encode Sans Condensed, sans-serif',
            size: 18,
            color: '#181818'
            },
        title: "<b>Fuzzy graph</b>",
        titlefont: {
            size: 32,
            },
        hovermode: false
    },
    config: {
        displayModeBar: false,
        scrollZoom: false
        }
};
var actual = {
        traces: undefined,
        layout: undefined,
        config: undefined
};
function stopPlotly(eobj, obj, curr){
    eobj.source.close();
    eobj.source = undefined;
    eobj.counter = 0;
    curr.config.scrollZoom = true;
    curr.layout.xaxis.range[0] = 0;
    curr.layout.xaxis.fixedrange = false;
    Plotly.react(obj, curr.traces, curr.layout, curr.config);
}
function initPlotly(eobj, obj, curr, tmp){
    curr.traces = [Object.assign({}, tmp.traces[0]), Object.assign({}, tmp.traces[1])];
    curr.layout = Object.assign({}, tmp.layout);
    curr.layout.xaxis.range = [0,1];
    curr.layout.xaxis.autorange = true;
    curr.config = Object.assign({}, tmp.config);
    Plotly.newPlot(obj, curr.traces, curr.layout, curr.config);
    getData(eobj,obj,curr);
}
function getData(eobj, obj, curr){
    if (typeof (EventSource) !== "undefined") {
        eobj.source = new EventSource(eobj.url);
        eobj.source.addEventListener("message", function (data) {
            data = JSON.parse(data.data);
            Plotly.extendTraces(obj, { y: [[data.y1], [data.y2]] }, [0,1]);
            if(eobj.max < eobj.counter++){
                Plotly.relayout(graph, 'xaxis.range', [++curr.layout.xaxis.range[0], ++curr.layout.xaxis.range[1]]);
            }
        }, false);
    }else{
        alert("Sorry, your browser does not support server-sent events...");
    }
}
$('.check').click(function(){
    let update = {
        opacity: this.checked ? 1 : 0,
    };
    let trace = $(this).attr('id') == "sin" ? 0 : 1;
    Plotly.restyle(graph, update, [trace]);
});
$('#button').click(function(){
    switch(state){
        case false:
            stopPlotly(eSrcObj, graph, actual);
            $(this).text("Reštart").removeClass('stop').addClass('restart');
            break;
        case true:
            initPlotly(eSrcObj, graph, actual, template);
            $(this).text("Stop").removeClass('restart').addClass('stop');
            break;
    }
    state = !state;
});
initPlotly(eSrcObj, graph, actual, template);
