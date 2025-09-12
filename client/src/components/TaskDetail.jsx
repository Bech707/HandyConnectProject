import React ,{useState, useEffect} from "react";
import apiService from "../services/api";
import { useSearchParams, useParams } from "react-router-dom";

const TaskDetail = () => {

    const [task ,setTask] = useState()
    const params = useParams()
    const [loading ,setLoading] = useState(false)
    const [info ,setInfo] = useState({
        proposedPrice:'',
        message:''
    })
    const [applying ,setApplying] = useState(false)
    const [error ,setError] = useState('')
    const [submitted, setSubmitted] = useState(false);

    // console.log(params);
    
    async function getTask(){
        try{
            const response = await apiService.getTask(params.id ,info)
            console.log("here: " ,response);
            
            if(response.success){
                setTask(response.task)
            }
        }   
        catch(e){
        }
    }

    useEffect(()=>{
        getTask()
    },[0])

    async function handleSubmit(e){
        e.preventDefault()

        try{
            const response = await apiService.applyToTask(params.id ,info)
            console.log(response);
            
            if(response.success){
                alert('Application send successfully')
                setInfo({message:'', proposedPrice:""})
            }else{
                alert('An error occured')
            }
        }
        catch(e){
            console.log(e.message);
            alert(e.message)
        }
    }

if(task){
    return(
        <React.Fragment>
            <div className="max-w-4xl mx-auto px-4 py-10">
            {/* Task Detail Card */}
            <div className="bg-white shadow-lg rounded-lg p-8 mb-10">
                <h1 className="text-3xl font-bold mb-4">{task.title}</h1>
                <p className="text-gray-700 mb-6">{task.description} Lorem, ipsum dolor sit amet consectetur adipisicing elit. Error, dolore reiciendis deleniti nihil ad ab eos qui? Accusantium, nihil? Quas, et ad? Fuga, repudiandae similique repellendus deserunt et nesciunt atque.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex justify-between">
                    <span className="text-gray-500">Budget:</span>
                    <span className="font-medium">
                    {task.budgetRange.min} - {task.budgetRange.max} {task.budgetRange.currency}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-500">Location:</span>
                    <span className="font-medium">{task.location.city}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-500">Category:</span>
                    <span className="font-medium">{task.category.name}</span>
                </div>
                </div>
            </div>

            {/* Apply Form */}
            <div className="bg-white shadow-md rounded-lg p-8">
                <h2 className="text-2xl font-semibold mb-4">Apply for this Task</h2>

                {submitted ? (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded">
                    Your proposal has been submitted!
                </div>
                ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Proposed Price ({task.budgetRange.currency})
                    </label>
                    <input
                        type="number"
                        value={info.proposedPrice}
                        onChange={(e) => setInfo({...info , proposedPrice:e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        min={task.budgetRange.min}
                    />
                    </div>

                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                    </label>
                    <textarea
                        value={info.message}
                        onChange={(e) => setInfo({...info ,message:e.target.value})}
                        required
                        rows="5"
                        className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
                    />
                    </div>

                    <button
                    type="submit"
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                    >
                    Submit Proposal
                    </button>
                </form>
                )}
            </div>
            </div>
        </React.Fragment>
    )

}else{

    <div>
        {loading && <div> loading... </div>}
        {error && <div> {error} </div>}
    </div>

}
}

export default TaskDetail