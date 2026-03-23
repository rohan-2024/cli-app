import dotenv from 'dotenv';
import PromptSync from 'prompt-sync';
dotenv.config({ path: "../.env" });
const prompt = PromptSync();

async function callHubSpotAPI(endpoint, methodName, body){
    // https://api.hubapi.com/crm-object-schemas/v3/schemas -> for custom objects
    // https://api.hubapi.com/crm/v3/objects/contacts/batch/read -> for batch
    // https://api.hubapi.com/crm/v3/objects/contacts -> for default objects
    // https://api.hubapi.com/crm/v3/properties/ -> for properties
try{
    const url=`https://api.hubapi.com/${endpoint}`;
    const options={
        method:methodName,
        headers:{
             Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`,
            'Content-Type': 'application/json'
        }
    };
      if(methodName ==='POST' || methodName ==='PATCH' || methodName ==='PUT'){
        options.body=JSON.stringify(body);
    }

    const response=await fetch(url,options);
    
    if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
    if (response.status === 204) {
    return { message: "Deleted successfully" };
}
    const data=await response.json();
    return data;
}catch(error){
    console.log("API errror: ",error.message);
    throw error;
}
}

// callHubSpotAPI('crm/v3/objects/contacts','POST',{properties:{firstname:"Testing",lastname:"testing",email:"xyztesting@gmail.com"}})


async function runHubspotCommand(command){
// get,post,patch,put,delete contacts
    const endpoint='crm/v3/objects/contacts';
    let method='';
    let body='';
    let trim=command.trim();
    let parts=trim.split(/\s+/);

    if(parts[0].toUpperCase()==="GET"){
         method='GET';//get contacts
         
    if(parts[1]==="contacts"){
        try{
            const data=await callHubSpotAPI(endpoint,method,body);
            // console.log(data)
        console.table(data.results.map((record)=>(
            {
                id:record?.id,
                firstname:record?.properties?.firstname,
                lastname:record?.properties?.lastname,
                email:record?.properties?.email
            }
            )));
        }catch(error){
            console.log("Error in GET request: ",error.message)
        }
    }
    else if(parts[1]==="contact"){
        try{
        const data=await callHubSpotAPI(endpoint+'/'+parts[2],method,body);
        console.log("Id: ",data?.id);
        console.log("First name: ",data?.properties?.firstname);
        console.log("Last name: ",data?.properties?.lastname);
        console.log("Email: ",data?.properties?.email);
        }catch(error){
            console.log("Error in GET request: ",error.message)
        }
    }

    }else if(parts[0].toUpperCase().startsWith("POST")){
        //{firstname:"Test3", lastname: "Sample", email: "testingsample3@sample.com"}
        method='POST';

        const first_name=prompt("Enter first name");
        const last_name=prompt("Enter last name");
        const email=prompt("Enter email");
        if(!email){
            console.log("Email is required !");
            return;
        }
        try{
            const res=await callHubSpotAPI(endpoint,method,{properties:{firstname:first_name, lastname:last_name,email:email}});
            console.log("Record added: ",
                {id:res?.id,"first name": res?.properties?.firstname, "last name":res?.properties?.lastname, email:res?.properties?.email})
          //  console.log(await callHubSpotAPI(endpoint,method,{properties:{firstname:first_name, lastname:last_name,email:email}}));
        }catch(error){
             console.log("Error in POST request: ",error.message)
        }
    
    }else if(parts[0].toUpperCase().startsWith("DELETE")){
        method='DELETE';
            try{
        console.log(await callHubSpotAPI(endpoint+'/'+parts[2],method));
        }catch(error){
            console.log("Error in DELETE request: ",error)
        }
        
    }else if(parts[0].toUpperCase().startsWith("PATCH")){
     method='PATCH';

        const contactId = parts[2];
       
        try{
             let existingData=await callHubSpotAPI(endpoint+"/"+contactId,'GET');
             if(!existingData){
                console.log("Contact does not exist")
                return;
             }
        let first_name=existingData.properties.firstname;
        let last_name=existingData.properties.lastname;
        let email=existingData.properties.email;
        let res=prompt("Enter first name or press 0 to keep existing: ");
        if(res && res!=="0"){
         first_name=res;
        }
        res=prompt("Enter last name or press 0 to keep existing: ");
        if(res && res!=="0"){
         last_name=res;
         }
        res=prompt("Enter email or press 0 to keep existing: ");
        if(res && res!=="0"){
         email=res;
        }
            const response=await callHubSpotAPI(endpoint+'/'+contactId,method,{properties:{firstname:first_name, lastname:last_name,email:email}})
            console.log("Record updated")
            console.log("Id: ",response?.id);
            console.log("First name: ",response?.properties?.firstname);
            console.log("Last name: ",response?.properties?.lastname);
            console.log("Email: ",response?.properties?.email);
        }catch(error){
            console.log("Error in PATCH request: ",error)
        }
    
    }else {
    console.log("Invalid command");
}
}

export default runHubspotCommand;