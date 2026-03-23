import runHubspotCommand from "./hubspot.js"
import runExcelCommand from "./excel.js";
import PromptSync from 'prompt-sync';

const prompt = PromptSync();


(async ()=>{
    while(true){
        console.log("1. Hubspot");
        console.log("2. Excel");
        console.log("3. Exit");
        let choice=prompt("Enter your choice: ");
        if(choice==="1"){
            let hubspot=true;
    while(hubspot){
    console.log("Try these commands:");
    console.log("GET contacts");
    console.log("GET contact <id>");
    console.log("POST contact");
    console.log("PATCH contact <id>");
    console.log("DELETE contact <id>");
    console.log("Exit")
    const command = prompt('Enter your command: ');
        if (command.toUpperCase() === 'exit') {
        console.log('Hubspot stopped.');
        hubspot=false;
        break;
        }
await runHubspotCommand(command)
}
}else if(choice==="2"){
    console.log("Try these commands:");
    console.log("GET contacts");
    console.log("GET contact <id>");
    console.log("POST contact");
    console.log("PATCH contact <id>");
    console.log("DELETE contact <id>");
    console.log("Exit")
    let excel=true;
     while(excel){
    const command = prompt('Enter your command: ');
        if (command.toUpperCase() === 'exit') {
        console.log('Excel stopped.');
        excel=false;
        break;
        }
        await runExcelCommand(command)
    }
}
else if(choice==="3"){
    console.log("Exited")
    break;
}else{
    console.log("Wrong choice, try again!")
}
}
})()