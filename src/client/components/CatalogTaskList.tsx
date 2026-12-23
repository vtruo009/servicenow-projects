import { CatalogTaskResponse } from '../types/catalogTask';

interface CatalogTaskListProps {
	loading: boolean;
	tasks: CatalogTaskResponse[];
	selectedTask: CatalogTaskResponse | null;
	onSelectTask: (task: CatalogTaskResponse) => void;
}

const CatalogTaskList = ({
	loading,
	tasks,
	selectedTask,
	onSelectTask,
}: CatalogTaskListProps) => {
	return (
		<>
			{loading ? (
				<div>Loading catalog tasks...</div>
			) : tasks.length === 0 ? (
				<div className='no-tasks'>No catalog tasks assigned to you</div>
			) : (
				tasks.map((task) => {
					return (
						<button
							key={task.sys_id.value}
							className={
								selectedTask?.sys_id.value === task.sys_id.value
									? 'selected-task'
									: ''
							}
							onClick={() => {
								onSelectTask(task);
							}}
						>
							<span>{task.number.display_value}</span>
							<span>{task.short_description.display_value}</span>
							<span>{task.assigned_to.display_value}</span>
							<span>{task.priority.display_value}</span>
							<span>{task.state.display_value}</span>
						</button>
					);
				})
			)}
		</>
	);
};

export default CatalogTaskList;
