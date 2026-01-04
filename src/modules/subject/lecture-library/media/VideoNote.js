import {
    ClockCircleOutlined,
    CloseSquareOutlined,
    DeleteOutlined,
    EditOutlined,
    SaveOutlined,
    ExclamationCircleOutlined,
} from '@ant-design/icons';
import { ReactComponent as DragIcon } from '@assets/icons/dots-six-vertical.svg';
import Empty from '@components/common/elements/Empty/Empty';
import RichTextField, { insertBaseURL, removeBaseURL } from '@components/common/form/RichTextField';
import TextClamp from '@components/common/form/TextClamp';
import VideoJsPlayer from '@components/common/form/VideoJsPlayer/VideoJsPlayer';
import apiConfig from '@constants/apiConfig';
import { closestCenter, DndContext } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import useDragDrop from '@hooks/useDragDrop';
import useFetch from '@hooks/useFetch';
import { showErrorMessage } from '@services/notifyService';
import { Button, Col, Flex, Form, Input, Modal, Row, Space, TimePicker, Tooltip } from 'antd';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import styles from './VideoNote.module.scss';
import classNames from 'classnames';
import TimePickerField from '@components/common/form/TimePickerField';
import useAuth from '@hooks/useAuth';
import { GROUP_KIND_PUBLISHER } from '@constants';

dayjs.extend(duration);

const secondsToDayjs = (seconds) => {
    return dayjs().startOf('day').add(seconds, 'second');
};

const dayjsToSeconds = (time) => {
    return dayjs.duration(time.diff(dayjs().startOf('day'))).asSeconds();
};
export default function VideoNotes() {
    const params = useParams();
    const { permissionCodes, profile } = useAuth();

    const { execute: executeCreate } = useFetch(apiConfig.lectureContent.create, {
        immediate: false,
    });
    const { execute: executeUpdate } = useFetch(apiConfig.lectureContent.update, {
        immediate: false,
    });
    const { execute: executeDelete } = useFetch(apiConfig.lectureContent.delete, {
        immediate: false,
    });
    const { execute: executeUpdateSort } = useFetch(apiConfig.lectureContent.delete, {
        immediate: false,
    });

    function addMarkerRange(startTime, endTime) {
        const controlBar = document.querySelector('.vjs-progress-control'); // Thanh timeline
        const duration = playerRef?.current.duration(); // Tổng thời lượng của video

        // Tạo phần tử dải nối
        const markerRange = document.createElement('div');
        markerRange.className = 'marker-range';

        // Tính toán vị trí và kích thước
        const startPercent = (startTime / duration) * 100; // Vị trí điểm bắt đầu
        const endPercent = (endTime / duration) * 100; // Vị trí điểm kết thúc
        const widthPercent = endPercent - startPercent; // Độ dài dải nối

        markerRange.style.left = `calc(${startPercent}% + 7px)`;
        markerRange.style.width = `calc(${widthPercent}%)`;
        markerRange.style.top = `45%`;

        // Thêm dải nối vào thanh timeline
        controlBar.appendChild(markerRange);
    }

    function clearMarkerRanges() {
        // Tìm tất cả các dải có class marker-range
        const markerRanges = document.querySelectorAll('.marker-range');

        // Xóa từng dải nối liền
        markerRanges.forEach((range) => range.remove());
    }
    const [activeNoteId, setActiveNoteId] = useState(null);
    const [expandedNoteId, setExpandedNoteId] = useState(null);
    const [notes, setNotes] = useState([]);
    const [isEdit, setEditing] = useState(false);
    const playerRef = useRef(null);
    const [form] = Form.useForm();
    const handlePlayerReady = useCallback((player) => {
        playerRef.current = player;
    }, []);

    const {
        execute: lecture,
        loading: lectureLoading,
        data: data,
    } = useFetch(apiConfig.lectureLibrary.getById, {
        immediate: true,
        pathParams: {
            id: params.lectureLibraryId,
        },
    });

    const addMarkers = (player, startTime, endTime, title) => {
        clearMarkerRanges();
        addMarkerRange(startTime, endTime);
    };
    const { loading: getCategoriesLoading, execute: executeGetNotes } = useFetch(apiConfig.lectureContent.getList, {
        immediate: true,
        params: {
            lectureLibraryId: params.lectureLibraryId,
            isPaged: 0,
        },
        mappingData: ({ data }) => {
            try {
                if (data?.content?.length > 0) {
                    if (playerRef?.current) {
                        clearMarkerRanges();
                        const current = data?.content?.find((item) => item.id === activeNoteId) || {};
                        addMarkers(current.startTime, current.endTime);
                    }
                }
            } catch (error) {
                console.log(error);
            }
            setNotes(data?.content || []);
        },
    });
    const handleNoteClick = (startTime, endTime, id, title) => {
        if (playerRef.current) {
            playerRef.current.currentTime(startTime);
            setActiveNoteId(id);
            addMarkers(playerRef.current, startTime, endTime, title);
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const toggleNoteExpansion = (id, data = []) => {
        const dataList = data?.length > 0 ? data : notes;
        if (expandedNoteId === id) {
            setExpandedNoteId(null);
            form.resetFields();
        } else {
            setExpandedNoteId(id);
            const note = dataList.find((note) => note.id === id);

            form.setFieldsValue({
                ...note,
                startTime: note?.startTime ? secondsToDayjs(note?.startTime) : undefined,
                endTime: note?.endTime ? secondsToDayjs(note?.endTime) : undefined,
                content: note?.content ? insertBaseURL(note?.content) : undefined,
            });
        }
    };

    const handleCancelEdit = (id) => {
        Modal.confirm({
            title: 'Xác nhận',
            content: 'Bạn có muốn huỷ không',
            okText: 'Đồng ý',
            cancelText: 'Hủy',
            onOk: () => {
                const isTempNote = id?.startsWith?.('temp-');
                if (isTempNote) {
                    setEditing(false);
                    executeGetNotes();
                }
                setExpandedNoteId(null);
                form.resetFields();
            },
        });
    };

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [noteToDelete, setNoteToDelete] = useState(null);

    const addNewNote = () => {
        const id = `temp-${Date.now()}`;
        const newNote = {
            id, // Temporary ID for local management
            content: '',

            lectureLibraryId: params.lectureLibraryId,
            ordering: (notes.length || 0) + 1,
            title: `Ghi chú ${(notes.length || 0) + 1}`,
            isNew: true,
        };
        setNotes([...notes, newNote]);
        setEditing(true);
        toggleNoteExpansion(id, [...notes, newNote]);
    };

    const deleteNote = () => {
        if (noteToDelete) {
            const isTempNote = noteToDelete?.startsWith?.('temp-');
            if (isTempNote) {
                // If it's a temporary note, just remove it from the state
                setNotes(notes.filter((note) => note.id !== noteToDelete));
                setEditing(false);
            } else {
                // Otherwise, call the delete API
                executeDelete({
                    pathParams: {
                        id: noteToDelete,
                    },
                    onCompleted: () => {
                        executeGetNotes();
                        playerRef?.current?.markers.removeAll();
                    },
                });
            }
            setNoteToDelete(null);
        }
        setDeleteModalVisible(false);
    };

    useEffect(() => {
        const player = playerRef.current;
        if (player) {
            const handleTimeUpdate = () => {
                const currentTime = player.currentTime();
                const activeNote = notes.find((note) => currentTime >= note.startTime && currentTime < note.endTime);
                setActiveNoteId(activeNote ? activeNote.id : null);
                if (activeNote) {
                    addMarkers(player, activeNote.startTime, activeNote.endTime, activeNote.title);
                }
            };

            player.on('timeupdate', handleTimeUpdate);

            return () => {
                player.off('timeupdate', handleTimeUpdate);
            };
        }
    }, [notes]);

    return (
        <div className={styles.container}>
            <div className={styles.videoContainer}>
                <VideoJsPlayer
                    handlePlayerReady={handlePlayerReady}
                    source={`${data?.data?.content}`}
                    className={styles.roundedVideo}
                />
                <div>
                    {data?.data?.description && (
                        <div className={styles.title}>
                            <div className={styles.note}>Mô tả</div>
                            <div
                                className={styles.description}
                                dangerouslySetInnerHTML={{
                                    __html: data?.data?.description,
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
            <div className={styles.notesContainer}>
                <div className={styles.notesHeader}>
                    <div className={styles.notesTitle}>Chỉnh sửa video</div>
                    <Flex align="center" gap={10}>
                        {(permissionCodes.includes(apiConfig.lectureContent?.create?.permissionCode) && profile?.kind == GROUP_KIND_PUBLISHER) ? (
                            <Button onClick={addNewNote} type="primary" disabled={isEdit}>
                                + Thêm mới
                            </Button>
                        ) : null
                        }
                        {/* <Tooltip title="Hiện thị vị trí của tất cả ghi chú">
                            <Button onClick={() => showAllMarkers(playerRef.current)}>
                                {isShowAllNotes ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                            </Button>
                        </Tooltip> */}
                    </Flex>
                </div>
                {notes?.length > 0 ? (
                    <NoteList
                        {...{
                            notes,
                            handleNoteClick,
                            expandedNoteId,
                            activeNoteId,
                            formatTime,
                            toggleNoteExpansion,
                            setNoteToDelete,
                            setDeleteModalVisible,
                            form,
                            handleCancelEdit,
                            playerRef,
                            executeUpdateSort,
                            isEdit,
                            executeUpdate,
                            executeCreate,
                            executeGetNotes,
                            setEditing,
                            setNotes,
                            setExpandedNoteId,
                            addMarkers,
                        }}
                    />
                ) : (
                    <Empty label="Chưa có mô tả, thêm ngay" />
                )}
            </div>
            <Modal
                title="Xác nhận xóa"
                open={deleteModalVisible}
                onOk={deleteNote}
                onCancel={() => {
                    setDeleteModalVisible(false);
                    setNoteToDelete(null);
                }}
                okText="Đồng ý"
                cancelText="Hủy"
                okButtonProps={{ type: 'primary' }}
            >
                <p>Bạn có chắc chắn muốn xóa ghi chú này không?</p>
            </Modal>
        </div>
    );
}

const NoteList = ({
    notes,
    isEdit,
    expandedNoteId,
    executeUpdate,
    executeCreate,
    executeGetNotes,
    setEditing,
    setNotes,
    setExpandedNoteId,
    ...props
}) => {
    const { profile } = useAuth();
    const [isDragging, setDragging] = useState(false);
    const canDrag = profile?.kind == GROUP_KIND_PUBLISHER;
    const { sortedData, onDragEndDnd, handleUpdate } = useDragDrop({
        data: notes || [],
        apiConfig: apiConfig.lectureContent.updateSort,
        indexField: 'ordering',
    });
    const handleValueChange = (value, id) => {
        let current = sortedData.find((item) => item.id === id);
        if (value?.startTime === null) {
            const { form } = props;
            form.setFieldsValue({
                endTime: undefined,
            });
        }
        if (value?.startTime) {
            value.startTime = dayjsToSeconds(value.startTime);
        }
        if (value?.endTime) {
            value.endTime = dayjsToSeconds(value.endTime);
        }
        if (current) {
            current = {
                ...current,
                ...value,
            };

            setNotes(
                sortedData.map((item, index) =>
                    item.id === id ? { ...current, ordering: index } : { ...item, ordering: index },
                ),
            );
        }
    };
    const handleUpdateNote = (values) => {
        const startTime = dayjsToSeconds(values.startTime);
        const endTime = dayjsToSeconds(values.endTime);
        if (values.content) values.content = removeBaseURL(values?.content);
        const hasConflict = sortedData.some((note) => {
            if (note.id !== expandedNoteId) {
                return (
                    (startTime >= note.startTime && startTime < note.endTime) ||
                    (endTime > note.startTime && endTime <= note.endTime) ||
                    (startTime < note.startTime && endTime > note.endTime)
                );
            }
            return false;
        });

        if (hasConflict) {
            showErrorMessage('Thời gian bắt đầu và kết thúc không được trùng lặp với các ghi chú khác.');
            return;
        }

        if (!isCorrectPosition(startTime, endTime, sortedData)) {
            showErrorMessage('Thời gian bắt đầu và kết thúc của ghi chú phải đảm bảo đúng thứ tự trong danh sách.');
            return;
        }

        const updatedNotes = sortedData.map((note, index) =>
            note.id === expandedNoteId
                ? {
                    ...note,
                    ...values,
                    ordering: index,
                    startTime: dayjs(values.startTime).diff(dayjs().startOf('day'), 'second'),
                    endTime: dayjs(values.endTime).diff(dayjs().startOf('day'), 'second'),
                }
                : {
                    ...note,
                    ordering: index,
                },
        );

        const currentNote = updatedNotes.find((note) => note.id === expandedNoteId);
        if (currentNote.isNew) {
            executeCreate({
                data: {
                    ...currentNote,
                    startTime: dayjs(values.startTime).diff(dayjs().startOf('day'), 'second'),
                    endTime: dayjs(values.endTime).diff(dayjs().startOf('day'), 'second'),
                },
                onCompleted: () => {
                    executeGetNotes();
                    setEditing(false);
                },
            });
        } else {
            executeUpdate({
                data: {
                    ...values,
                    id: expandedNoteId,
                    startTime: dayjs(values.startTime).diff(dayjs().startOf('day'), 'second'),
                    endTime: dayjs(values.endTime).diff(dayjs().startOf('day'), 'second'),
                },
                onCompleted: () => {
                    executeGetNotes();
                    setEditing(false);
                },
            });
        }

        setNotes(updatedNotes);
        setExpandedNoteId(null);
    };

    return (
        <div className={styles.notesList}>
            <DndContext
                collisionDetection={closestCenter}
                onDragEnd={({ active, over }) => {
                    if (!canDrag) return;
                    onDragEndDnd({ active, over });
                    setDragging(false);
                }}
                onDragStart={() => {
                    if (!canDrag) return;
                    setDragging(true);
                }}
            >
                <SortableContext items={sortedData} strategy={verticalListSortingStrategy}>
                    {sortedData?.map?.((note, index) => (
                        <NoteItem
                            key={note.id}
                            {...{
                                note,
                            }}
                            isEdit={isEdit}
                            isDragging={isDragging}
                            isNew={note.isNew}
                            handleValueChange={handleValueChange}
                            expandedNoteId={expandedNoteId}
                            handleUpdateNote={handleUpdateNote}
                            {...props}
                        />
                    ))}
                </SortableContext>
            </DndContext>
        </div>
    );
};

const NoteItem = ({
    note,
    handleNoteClick,
    expandedNoteId,
    activeNoteId,
    index,
    formatTime,
    toggleNoteExpansion,
    setNoteToDelete,
    setDeleteModalVisible,
    form,
    handleUpdateNote,
    handleCancelEdit,
    playerRef,
    isEdit,
    isDragging,
    handleValueChange,
    addMarkers,
    isNew,
}) => {
    const { attributes, listeners, setNodeRef, transform, transition, setActivatorNodeRef } = useSortable({
        id: note.id,
    });
    const { permissionCodes, profile } = useAuth();
    const style = {
        transform: CSS.Transform.toString(transform),
        // transition,
    };
    const isExpanded = expandedNoteId === note.id;
    return (
        <div className={styles.noteWrapper} ref={setNodeRef} style={style} {...attributes}>
            <div
                className={`${styles.noteItem} ${activeNoteId === note.id ? styles.activeNote : ''} ${index % 2 === 0 ? styles.evenNote : styles.oddNote}`}
                onClick={() => handleNoteClick(note.startTime, note.endTime, note.id, note.title)}
            >
                <div className={styles.noteContent}>
                    <div className={styles.dragIcon}>
                        <DragIcon
                            style={{
                                color: 'rgb(171 171 171)',
                            }}
                            {...listeners}
                        />
                    </div>
                    <span className={styles.noteTimestamp}>
                        {note.startTime ? formatTime(note.startTime) : 'Trống'} -{' '}
                        {note.endTime ? formatTime(note.endTime) : 'Trống'}
                    </span>
                    <TextClamp lineClamp={1}>{note.title}</TextClamp>
                </div>

                <div className={styles.noteActions}>
                    {!isExpanded ? (
                        <Button
                            icon={
                                <EditOutlined className={classNames(styles.arrowIcon, isExpanded && styles.rotated)} />
                            }
                            size="small"
                            disabled={isEdit || !permissionCodes.includes(apiConfig.lectureContent?.update?.permissionCode) || profile?.kind != GROUP_KIND_PUBLISHER}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleNoteClick(note.startTime, note.endTime, note.id, note.title);
                                toggleNoteExpansion(note.id);
                            }}
                        />
                    ) : (
                        <>
                            <Button
                                icon={<SaveOutlined />}
                                size="small"
                                type="primary"
                                onClick={() => {
                                    form.submit();
                                }}
                            />
                            <Button
                                size="small"
                                onClick={() => {
                                    handleCancelEdit(note.id);
                                }}
                                color="danger"
                                variant="solid"
                                icon={<CloseSquareOutlined />}
                            ></Button>
                        </>
                    )}

                    <Button
                        icon={<DeleteOutlined />}
                        size="small"
                        danger
                        disabled={isEdit || !permissionCodes.includes(apiConfig.lectureContent?.delete?.permissionCode) || profile?.kind != GROUP_KIND_PUBLISHER}
                        onClick={(e) => {
                            e.stopPropagation();
                            setNoteToDelete(note.id);
                            setDeleteModalVisible(true);
                        }}
                    />
                </div>
            </div>
            {expandedNoteId === note.id && !isDragging && (
                <ContentForm
                    form={form}
                    playerRef={playerRef}
                    {...{ handleUpdateNote, handleCancelEdit, id: note.id, handleValueChange, addMarkers }}
                />
            )}
        </div>
    );
};

const ContentForm = ({ form, handleUpdateNote, handleCancelEdit, id, playerRef, handleValueChange, addMarkers }) => {
    const handleSetCurrentTime = (fieldName) => {
        if (playerRef.current) {
            const currentTime = Math.floor(playerRef.current.currentTime());
            const otherFieldName = fieldName === 'startTime' ? 'endTime' : 'startTime';
            const otherTime = form.getFieldValue(otherFieldName);
            if (
                (fieldName === 'startTime' && (!otherTime || currentTime < dayjsToSeconds(otherTime))) ||
                (fieldName === 'endTime' && (!otherTime || currentTime > dayjsToSeconds(otherTime)))
            ) {
                form.setFieldsValue({
                    [fieldName]: secondsToDayjs(currentTime),
                });
                handleValueChange({ [fieldName]: secondsToDayjs(currentTime) }, id);
            } else {
                form.setFields([
                    {
                        name: fieldName,
                        errors: [
                            `${fieldName === 'startTime' ? 'Start' : 'End'} time must be ${fieldName === 'startTime' ? 'less than' : 'greater than'} ${otherFieldName === 'startTime' ? 'start' : 'end'} time`,
                        ],
                    },
                ]);
            }
        }
    };

    const timeFormat = 'HH:mm:ss';
    return (
        <div className={styles.editNoteForm}>
            <Form
                form={form}
                layout="vertical"
                onFinish={handleUpdateNote}
                id="video-form"
                onValuesChange={(value) => handleValueChange(value, id)}
            >
                <Form.Item name="title" label="Tiêu đề">
                    <Input />
                </Form.Item>
                <Row gutter={[12, 12]}>
                    <Col span={12}>
                        <Space.Compact style={{ width: '100%' }}>
                            <Form.Item
                                name="startTime"
                                label="Thời gian bắt đầu"
                                dependencies={['endTime']}
                                style={{ width: '100%' }}
                                onReset={() => console.log('first')}
                                rules={[
                                    { required: true, message: 'Hãy chọn thời gian!' },
                                    {
                                        validator: (_, value) => {
                                            const endTime = form.getFieldValue('endTime');
                                            if (value && endTime && value.isAfter(endTime)) {
                                                return Promise.reject(
                                                    'Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc',
                                                );
                                            }
                                            const videoDuration = playerRef.current.duration();
                                            const videoDurationInSeconds = videoDuration ? videoDuration : 0;
                                            const valueInSeconds = value
                                                ? value.diff(dayjs().startOf('day'), 'second')
                                                : 0;
                                            if (value && videoDuration && valueInSeconds > videoDurationInSeconds) {
                                                return Promise.reject(
                                                    'Thời gian bắt đầu không được dài hơn thời lượng của video',
                                                );
                                            }
                                            return Promise.resolve();
                                        },
                                    },
                                ]}
                            >
                                <TimePicker
                                    format={timeFormat}
                                    showNow={false}
                                    style={{ width: '100%' }}
                                    suffixIcon={null}
                                    placeholder="Thời gian bắt đầu"
                                    onEmptied={() => console.log('first')}
                                />
                            </Form.Item>

                            <Button
                                type="primary"
                                onClick={() => handleSetCurrentTime('startTime')}
                                style={{ marginTop: '30px' }}
                            >
                                <Tooltip title="Lấy thời gian hiện tại của video">
                                    <ClockCircleOutlined />
                                </Tooltip>
                            </Button>
                        </Space.Compact>
                    </Col>
                    <Col span={12}>
                        <Space.Compact style={{ width: '100%' }}>
                            <Form.Item
                                name="endTime"
                                label="Thời gian kết thúc"
                                dependencies={['startTime']}
                                style={{ width: '100%' }}
                                rules={[
                                    { required: true, message: 'Hãy chọn thời gian!' },
                                    {
                                        validator: (_, value) => {
                                            const startTime = form.getFieldValue('startTime');

                                            if (value && startTime && value.isBefore(startTime)) {
                                                return Promise.reject(
                                                    'Thời gian kết thúc phải lớn hơn thời gian bắt đầu',
                                                );
                                            }
                                            const videoDuration = playerRef.current.duration();
                                            const videoDurationInSeconds = videoDuration ? videoDuration : 0;
                                            const valueInSeconds = value
                                                ? value.diff(dayjs().startOf('day'), 'second')
                                                : 0;
                                            if (value && videoDuration && valueInSeconds > videoDurationInSeconds) {
                                                return Promise.reject(
                                                    'Thời gian bắt đầu không được dài hơn thời lượng của video',
                                                );
                                            }
                                            return Promise.resolve();
                                        },
                                    },
                                ]}
                            >
                                <TimePicker
                                    format={timeFormat}
                                    showNow={false}
                                    style={{ width: '100%' }}
                                    suffixIcon={null}
                                    placeholder="Thời gian kết thúc"
                                />
                            </Form.Item>
                            <Button
                                type="primary"
                                onClick={() => handleSetCurrentTime('endTime')}
                                style={{ marginTop: '30px' }}
                            >
                                <Tooltip title="Lấy thời gian hiện tại của video">
                                    <ClockCircleOutlined />
                                </Tooltip>
                            </Button>
                        </Space.Compact>
                    </Col>
                </Row>
                <RichTextField
                    label="Nội dung"
                    name="content"
                    style={{ background: '#fff', height: '550px', marginBottom: 38 }}
                />
                {/* <Form.Item style={{ marginTop: 50 }}>
                    <Flex justify="end" gap={10}>
                        <Button color="danger" variant="solid" onClick={() => handleCancelEdit(id)}>
                            Hủy
                        </Button>
                        <Button type="primary" htmlType="submit" style={{ marginRight: '10px' }}>
                            Lưu
                        </Button>
                    </Flex>
                </Form.Item> */}
            </Form>
        </div>
    );
};

function isCorrectPosition(startTime, endTime = 0, intervals = []) {
    for (let i = 0; i <= intervals.length; i++) {
        const prevInterval = intervals[i - 1];
        const nextInterval = intervals[i];

        const isAfterPrev = !prevInterval || prevInterval.endTime <= startTime;
        const isBeforeNext = !nextInterval || endTime <= nextInterval.startTime;

        if (isAfterPrev && isBeforeNext) {
            return false;
        }
    }

    return true;
}
