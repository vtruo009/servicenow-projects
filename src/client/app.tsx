import React, { useState, useEffect } from 'react';
import CatalogTaskList from './components/CatalogTaskList';
import CatalogTaskDetail from './components/CatalogTaskDetail';
import './app.css';
import { CatalogTaskResponse } from './types/catalogTask';
import { CatalogTaskService } from './services/CatalogTaskService';

const service = new CatalogTaskService();

export default function App() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [selectedTask, setSelectedTask] = useState<CatalogTaskResponse | null>(
		null,
	);
	const [taskList, setTaskList] = useState<CatalogTaskResponse[]>([]);

	useEffect(() => {
		let isActive = true;
		const fetchTasks = async () => {
			try {
				const tasks = await service.getMyCatalogTasks();
				if (isActive) setTaskList(tasks);
			} catch (error) {
				if (isActive)
					setError(error instanceof Error ? error.message : 'Unknown Error');
			} finally {
				if (isActive) setLoading(false);
			}
		};

		fetchTasks();

		return () => {
			isActive = false;
		};
	}, []);

	if (error) return <div>Unable to load catalog tasks.</div>;

	function onTaskUpdated(updatedTask: CatalogTaskResponse): void {
		setSelectedTask(updatedTask);
		setTaskList((previousTasks) =>
			previousTasks.map((task) =>
				task.sys_id.value === updatedTask.sys_id.value ? updatedTask : task,
			),
		);
	}

	return (
		<div className='incident-app'>
			<CatalogTaskList
				onSelectTask={setSelectedTask}
				loading={loading}
				tasks={taskList}
				selectedTask={selectedTask}
			/>
			<CatalogTaskDetail
				selectedTask={selectedTask}
				onTaskUpdated={onTaskUpdated}
			/>
		</div>
	);
}
