import XLSX, { read }  from 'xlsx';
import dotenv from 'dotenv';
import PromptSync from 'prompt-sync';
import fs from 'fs';
import path from 'path';
dotenv.config({ path: "../.env" });
const prompt = PromptSync();

const excelPath = process.env.EXCEL_PATH;

  const dir = path.dirname(excelPath);

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log("Directory created at:", dir);
    }

    if (!fs.existsSync(excelPath)) {
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(workbook, excelPath);
        console.log("New Excel file created at:", excelPath);
    }



function readExcel(){
    try{
        const workbook = XLSX.readFile(excelPath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data= XLSX.utils.sheet_to_json(sheet);
       // console.table(data)
        return data;
    }catch(error){
        console.log("Error reading file: ", error.message);
        throw error;
    }
}

function writeExcel(newData){

    try{
        let existingData = readExcel();
        const combinedData=[...existingData, ...newData];

        const worksheet = XLSX.utils.json_to_sheet(combinedData);
        const newWorkbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(newWorkbook, worksheet, "Sheet1");
        XLSX.writeFile(newWorkbook, excelPath);
        console.log("Data added");
        console.table(newData);

    }catch(error){
        console.log("Error writing file: ", error.message);
        throw error;
    }
}

function deleteById(idToDelete) {
    try {
        let existingData = readExcel();
        const idNum = Number(idToDelete); 

        const filteredData = existingData.filter(row => row.id !== idNum);

        const worksheet = XLSX.utils.json_to_sheet(filteredData);
        const newWorkbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(newWorkbook, worksheet, "Sheet1");
        XLSX.writeFile(newWorkbook, excelPath);

        console.log("Deleted row with id = ",idNum);
    } catch (error) {
        console.log("Error deleting row: ", error.message);
        throw error;
    }
}

function patchById(idToPatch) {
    try {
        const data = readExcel();
        let updated = false;
        const idNum = Number(idToPatch);
        
        const newData = data.map(row => {
            if (row.id === idNum) {
                const newRow = { ...row };
                 let first_name = newRow["first name"];
                let last_name = newRow["last name"];
                let email = newRow["email"];

                 let res = prompt("Enter first name or press 0 to keep existing: ");
                if (res && res !== "0") {
                    first_name = res;
                }

                res = prompt("Enter last name or press 0 to keep existing: ");
                if (res && res !== "0") {
                    last_name = res;
                }

                res = prompt("Enter email or press 0 to keep existing: ");
                if (res && res !== "0") {
                    email = res;
                }
                newRow["first name"] = first_name;
                newRow["last name"] = last_name;
                newRow["email"] = email;

                updated = true;
                return newRow;            
            }
            return row;
        });

        if (!updated) {
            console.log("No row found with id = ",idToPatch);
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(newData);
        const newWorkbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(newWorkbook, worksheet, "Sheet1");
        XLSX.writeFile(newWorkbook, excelPath);
        console.log("Row updated with id = ",idNum);
        console.table(newData.filter(r => r.id === idNum));
    } catch (error) {
        console.log("Error patching row:", error.message);
        throw error;
    }
}

function getLastId(){
     try{
        const data = readExcel();

        if(!data || data.length === 0){
            return 0;
        }

        const lastRow = data[data.length - 1];

        return lastRow.id;
    }catch(error){
        console.log("Error getting last id: ", error.message);
        throw error;
    }
}
async function runExcelCommand(command){
// get,post,patch,put,delete contacts (excel version)

    if(command.toUpperCase().startsWith("GET")){
        
        if(command.substring(4)==="contacts"){
            try{
                const data = readExcel();
                console.table(data);
            }catch(error){
                console.log("Error in GET request: ", error);
            }

        }
        else if(command.substring(4,11)==="contact"){
            try{
                const id = command.substring(12);
                const data = readExcel();
                const record = data.find(r => r.id == id);

                if(!record){
                    console.log("No row found with id = ", id);
                    return;
                }

                console.log("Id: ", record.id);
                console.log("First name: ", record["first name"]);
                console.log("Last name: ", record["last name"]);
                console.log("Email: ", record["email"]);

            }catch(error){
                console.log("Error in GET request: ", error);
            }
        }

    }else if(command.toUpperCase().startsWith("POST")){

        const id=getLastId()+1;
        const first_name = prompt("Enter first name");
        const last_name = prompt("Enter last name");
        const email = prompt("Enter email");

        const newRow = [{
            id: id,
            "first name": first_name,
            "last name": last_name,
            "email": email
        }];

        try{
            writeExcel(newRow);
        }catch(error){
            console.log("Error in POST request: ", error);
        }

    }else if(command.toUpperCase().startsWith("DELETE")){
        
        try{
            const id = command.substring(15);
            deleteById(id);
        }catch(error){
            console.log("Error in DELETE request: ", error);
        }

    }else if(command.toUpperCase().startsWith("PATCH")){
        
        try{
            const id = command.substring(14);
            patchById(id);
        }catch(error){
            console.log("Error in PATCH request: ", error);
        }

    }else{
        console.log("Invalid command, Try these commands:");
        console.log("GET contacts");
        console.log("GET contact <id>");
        console.log("POST contact");
        console.log("PATCH contact <id>");
        console.log("DELETE contact <id>");
        console.log("Exit")
    }
}

export default runExcelCommand;