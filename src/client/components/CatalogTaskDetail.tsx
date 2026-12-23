import { useEffect, useState } from 'react';
import { CatalogTaskResponse } from '../types/catalogTask';
import './CatalogTaskDetail.css';

import { CatalogVariableResponse } from '../types/CatalogVariableResponse';
import { CatalogTaskService } from '../services/CatalogTaskService';
import { RequestedItemResponse } from '../types/RequestedItem';
import { RequestedItemService } from '../services/RequestedItemService';

interface CatalogTaskDetailProps {
	selectedTask: CatalogTaskResponse | null;
	onTaskUpdated: (updatedTask: CatalogTaskResponse) => void;
}

const TASK_STATES = {
	Pending: '-5',
	Open: '1',
	'Work in Progress': '2',
	'Closed Complete': '3',
	'Closed Incomplete': '4',
	'Closed Skipped': '7',
};

const ritmService = new RequestedItemService();
const taskService = new CatalogTaskService();

const CatalogTaskDetail = ({
	selectedTask,
	onTaskUpdated,
}: CatalogTaskDetailProps) => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [relatedRITM, setRelatedRITM] = useState<RequestedItemResponse | null>(
		null,
	);
	const [ritmVariables, setRitmVariables] = useState<CatalogVariableResponse[]>(
		[],
	);
	const [selectedState, setSelectedState] = useState<string>(
		selectedTask?.state.value ?? '',
	);
	const [isSaving, setIsSaving] = useState(false);
	const [saveError, setSaveError] = useState('');
	const [saveSuccess, setSaveSuccess] = useState('');
	const ritmID = selectedTask?.request_item?.value;

	// Handles fetching related RITM and its info
	useEffect(() => {
		let isActive = true;
		setRelatedRITM(null);
		setRitmVariables([]);
		setError('');

		const fetchRITM = async () => {
			if (!ritmID) {
				setLoading(false);
				return;
			}

			setLoading(true);
			try {
				const ritm = await ritmService.getRITM(ritmID);
				const ritmVariables = await ritmService.getVariables(ritmID);
				if (isActive && ritm) {
					setRelatedRITM(ritm);
					setRitmVariables(ritmVariables);
				}
			} catch (e) {
				if (isActive)
					setError(e instanceof Error ? e.message : 'Unknown Error');
			} finally {
				if (isActive) setLoading(false);
			}
		};

		fetchRITM();

		return () => {
			isActive = false;
		};
	}, [ritmID]);

	// Synchronizes the selected task's state with the dropdown.
	useEffect(() => {
		setSelectedState(selectedTask?.state.value || '');
		setSaveError('');
	}, [selectedTask?.sys_id.value, selectedTask?.state.value]);

	// Clears success message when task changes;
	useEffect(() => {
		setSaveSuccess('');
	}, [selectedTask?.sys_id.value]);

	if (!selectedTask) {
		return <div>No task selected</div>;
	}

	const saveTaskState = async (sysID: string) => {
		setIsSaving(true);
		setSaveError('');
		setSaveSuccess('');

		try {
			const response = await taskService.updateTaskState(sysID, selectedState);
			onTaskUpdated(response);
			setSaveSuccess('State updated successfully!');
		} catch (error) {
			setSaveError(
				error instanceof Error
					? error.message
					: 'Unknown error when updating state.',
			);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div>
			<h2>Task {selectedTask.number.display_value}</h2>
			<p>{selectedTask.short_description.display_value}</p>
			<p>{selectedTask.description.display_value}</p>
			<label htmlFor='task-state'>Task State</label>
			<select
				id='task-state'
				value={selectedState}
				onChange={(e) => {
					setSelectedState(e.target.value);
					setSaveSuccess('');
				}}
			>
				{Object.keys(TASK_STATES).map((state) => (
					<option
						key={state}
						value={TASK_STATES[state as keyof typeof TASK_STATES]}
					>
						{state}
					</option>
				))}
			</select>
			<button
				disabled={isSaving || selectedState === selectedTask.state.value}
				onClick={() => saveTaskState(selectedTask.sys_id.value)}
			>
				{isSaving ? 'Saving...' : 'Save'}
			</button>
			<div>
				{saveError && <p role='alert'>{saveError}</p>}
				{saveSuccess && <p role='status'>{saveSuccess}</p>}
			</div>
			<h2>RITM Info.</h2>
			{loading ? (
				<div role='status'>Loading related RITM info.</div>
			) : error ? (
				<div role='alert'>Unable to retrieve related RITM.</div>
			) : !relatedRITM ? (
				<div>No related RITM for task {selectedTask.number.display_value}</div>
			) : (
				<div>
					<p>{relatedRITM.number.display_value}</p>
					<p>{relatedRITM.short_description.display_value}</p>
					<p>{relatedRITM.requested_for.display_value}</p>
					<p>{relatedRITM.state.display_value}</p>
					<p>{relatedRITM.cat_item.display_value}</p>
					{ritmVariables.length > 0 ? (
						ritmVariables.map((item, index) => {
							return (
								<div key={index}>
									<p>{item.question}</p>
									<p>{item.answer}</p>
								</div>
							);
						})
					) : (
						<p>Related RITM has no variables</p>
					)}
				</div>
			)}
		</div>
	);
};

export default CatalogTaskDetail;
