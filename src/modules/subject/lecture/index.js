import {
    SaveOutlined,
    EditOutlined,
    DeleteOutlined,
    PlayCircleOutlined,
    WarningOutlined,
    CheckOutlined,
    CloseOutlined,
    LockOutlined,
    SendOutlined,
    VerticalAlignMiddleOutlined,
    PlusOutlined,
    UnlockOutlined,
    VideoCameraOutlined,
    ArrowRightOutlined,
} from '@ant-design/icons';
import ListPage from '@components/common/layout/ListPage';
import PageWrapper from '@components/common/layout/PageWrapper';
import DragDropTableV2 from '@components/common/table/DragDropTableV2';
import {
    GROUP_KIND_ADMIN,
    GROUP_KIND_PUBLISHER,
    LECTURE_LIFECYCLE_APPROVED,
    LECTURE_LIFECYCLE_CREATED,
    LECTURE_LIFECYCLE_DELETE,
    LECTURE_LIFECYCLE_EDIT,
    LECTURE_VIDEO,
    portalUrl,
    STATUS_ACTIVE,
    STATUS_DELETE,
    STATUS_INACTIVE,
    STATUS_PENDING,
    STATUS_REJECTED,
    STATUS_REQUIRED,
    VIDEO_STATE_COMPLETED,
    VIDEO_STATE_IN_PROGRESS,
} from '@constants';
import apiConfig from '@constants/apiConfig';
import useDragDrop from '@hooks/useDragDrop';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { Button, Modal, Tag } from 'antd';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './lecture.module.scss';
import { useDispatch, useSelector } from 'react-redux';
import { actions } from '@store/actions/app';
import { selectedRowKeySelector } from '@selectors/app';
import { commonMessage } from '@locales/intl';
import { BaseTooltip } from '@components/common/form/BaseTooltip';
import routes from '@routes';
import { getCacheAccessToken } from '@services/userService';
import { showErrorMessage, showSucsessMessage } from '@services/notifyService';
import useQueryParams from '@hooks/useQueryParams';
import useFetch from '@hooks/useFetch';
import VideoBookModal from '../VideoBookModal';
import useDisclosure from '@hooks/useDisclosure';
import useAuth from '@hooks/useAuth';
import ChangeStatusSubjectModal from '../ChangeStatusSubjectModal';
import RequireSubjectModal from '../RequireSubjectModal';
import SubjectHistoryModal from '../SubjectHistoryModal';

const LectureListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { profile } = useAuth();
    const { subjectId } = useParams();
    const { params } = useQueryParams();
    const subjectName = params.get('subjectName');
    const [ videoState, setVideoState ] = useState(null);
    const selectedRowKey = useSelector(selectedRowKeySelector);
    const [section, setSection] = useState();
    const userAccessToken = getCacheAccessToken();   
    const [opened, { open, close }] = useDisclosure();
    const [historyOpened, { open: openHistory, close: closeHistory }] = useDisclosure();
    const [subjectDetail, setSubjectDetail] = useState(null);

    const [ openedChangeStatusModal, { open: openChangeStatusModal, close: closeChangeStatusModal } ] = useDisclosure(false);
    const [ openedRequireSubjectModal, { open: openRequireSubjectModal, close: closeRequireSubjectModal } ] = useDisclosure(false);


    const { execute: executeGetSubjectById } = useFetch(apiConfig.subject.getById, {
        immediate: false,
    });
    const handleGetSubjectById = (id) => {
        executeGetSubjectById({
            pathParams: { id },
            onCompleted: (res) => {
                if (res.result === true) {
                    setSubjectDetail(res.data);
                    setVideoState(res.data.videoState);
                }
            },
            onError: (err) => {
                showErrorMessage(err);
            },
        });
    };

    const { execute: executeMerge } = useFetch(apiConfig.subject.mergeVideo, { immediate: false });
    const handleMergeVideo = (subjectId) => {
        executeMerge({
            data: { subjectId },
            onCompleted: (res) => {
                showSucsessMessage('Gửi yêu cầu gộp thành công !');
                handleGetSubjectById(subjectId);
            },
            onError: (err) => {
                if (err.response?.data?.code === 'ERROR-SUBJECT-0004') {
                    showErrorMessage('Khóa học không có video để gộp!');
                } else {
                    showErrorMessage('Gửi yêu cầu gộp thất bại !');
                }
            },
        });
    };


    const { execute: executeRequiredSubject, loading: loadingRequireSubject } = useFetch(apiConfig.subject.required, { immediate: false });
    const handleRequiredSubject = (subjectId, note) => {
        executeRequiredSubject({
            data: { subjectId, note },
            onCompleted: (res) => {
                showSucsessMessage('Gửi yêu cầu duyệt Khóa học thành công !');
                handleGetSubjectById(subjectId);
                closeRequireSubjectModal();
            },
            onError: (err) => {
                if (err.response?.data?.result === false) {
                    if (err.response?.data?.code === 'ERROR-SUBJECT-0010') {
                        showErrorMessage('Vui lòng gộp video trước khi gửi yêu cầu duyệt!');
                        closeRequireSubjectModal();
                        return;
                    } else if (err.response?.data?.code === 'ERROR-SUBJECT-0011') {
                        showErrorMessage('Có video bị khóa hoặc không tồn tại trong khóa học!');
                        closeRequireSubjectModal();
                        return;
                    } else {
                        showErrorMessage('Gửi yêu cầu duyệt Khóa học thất bại !');
                        closeRequireSubjectModal();
                        return;
                    }
                }
            },
        });
    };

    const { execute: executeChangeStatus, loading: loadingChangeStatus } = useFetch(apiConfig.subject.changeStatus, {
        immediate: false,
    });
    const [newStatus, setNewStatus] = useState();


    const handleChangeStatus = (id, status, note = null) => {
        if (status === STATUS_ACTIVE) {
            Modal.confirm({
                title: 'Bạn có chắc chắn muốn chấp thuận Khóa học này?',
                okText: 'Có',
                cancelText: 'Không',
                onOk: () => {
                    executeChangeStatus({
                        data: { id, newStatus: status, note },
                        onCompleted: (response) => {
                            if (response.result === true) {
                                if (subjectDetail?.status === STATUS_REQUIRED) {
                                    navigate(routes.subjectListPage.path);
                                    showSucsessMessage('Đã duyệt Khóa học');
                                } else {
                                    handleGetSubjectById(subjectId);
                                    showSucsessMessage('Mở khóa Khóa học thành công');
                                }
                            }
                        },
                        onError: (error) => {
                            if (error.response?.data?.code === 'ERROR-SUBJECT-0011') {
                                showErrorMessage('Có video bị khóa hoặc không tồn tại trong Khóa học, không thể duyệt!');
                            } else {
                                showErrorMessage('Cập nhật trạng thái thất bại');
                            }
                        },
                    });
                },
            });
        } else if (status === STATUS_REJECTED) {
            executeChangeStatus({
                data: { id, newStatus: status, note },
                onCompleted: (response) => {
                    if (response.result === true) {
                        showSucsessMessage('Đã từ chối khóa học');
                        closeChangeStatusModal();
                        navigate(routes.requiredSubjectListPage.path);
                    }
                },
                onError: (error) => {
                    closeChangeStatusModal();
                    if (error.response?.data?.code === 'ERROR-SUBJECT-0011') {
                        showErrorMessage('Có video bị khóa hoặc không tồn tại trong Khóa học, không thể duyệt!');
                    } else {
                        showErrorMessage('Cập nhật trạng thái thất bại');
                    }
                },
            });
        } else if (status === STATUS_INACTIVE) {
            executeChangeStatus({
                data: { id, newStatus: status, note },
                onCompleted: (response) => {
                    if (response.result === true) {
                        showSucsessMessage('Khóa Khóa học thành công');
                        closeChangeStatusModal();
                        handleGetSubjectById(subjectId);
                    }
                },
                onError: (error) => {
                    console.log(error);
                    closeChangeStatusModal();
                    showErrorMessage('Cập nhật trạng thái thất bại');
                },
            });
        }
    };

    const handleLectureNameClick = (record) => {
        if (location.pathname.includes('/required-subject/lecture')) {
            navigate(
                routes.requiredSubjectLectureSavePage.path.replace(':id', record.id).replace(':subjectId', subjectId) + `?subjectId=${subjectId}&subjectName=${subjectName}&totalLecture=${data?.length || 0}`, { state: { action: 'edit' } },
            );
        } else {
            navigate(
                routes.lectureSavePage.path.replace(':id', record.id).replace(':subjectId', subjectId) + `?subjectId=${subjectId}&subjectName=${subjectName}&totalLecture=${data?.length || 0}`, { state: { action: 'edit' } },
            );
        }
    };

    const handleVideoClick = (record) => {
        if (location.pathname.includes('/required-subject/lecture')) {
            navigate(routes.requiredSubjectLectureLibraryMediaPage.path.replace(':subjectId', subjectId).replace(':lectureLibraryId', record.lectureLibrary.id) + `?subjectId=${subjectId}&subjectName=${subjectName}&lectureLibraryId=${record.lectureLibrary.id}`);
        } else {
            navigate(routes.subjectLectureLibraryMediaPage.path.replace(':subjectId', subjectId).replace(':lectureLibraryId', record.lectureLibrary.id) + `?subjectId=${subjectId}&subjectName=${subjectName}&lectureLibraryId=${record.lectureLibrary.id}`);
        }
    };
    // const videoLink = `${portalUrl}verify/${id}`;
    // const videoLink = `http://localhost:3000/video-review-cms/${id}`;
    // const videoLink = `http://localhost:3000/verify-subject/${id}?accessToken=${accessToken}`;

    const { data, mixinFuncs, loading, changePagination, pagePath, serializeParams } = useListBase({
        apiConfig: {
            getList: apiConfig.lecture.getList,
            delete: apiConfig.lecture.delete,
            update: apiConfig.lecture.update,
            getById: apiConfig.lecture.getById,
        },
        options: {
            pageSize: 40,
            objectName: translate.formatMessage(pageOptions.objectName)?.toLowerCase(),
        },
        override: (funcs) => {
            funcs.changeFilter = (filter) => {
                mixinFuncs.setQueryParams(
                    serializeParams({ ...filter, subjectId: subjectId, subjectName: subjectName, pageSize: 40 }),
                );
            };
            funcs.getItemDetailLink = (dataRow) => {
                return `${pagePath}/${dataRow.id}?subjectId=${subjectId}&subjectName=${subjectName}&totalLecture=${data?.length || 0}`;
            };
            funcs.getCreateLink = () => {
                return `${pagePath}/create?subjectId=${subjectId}&subjectName=${subjectName}&sectionId=${section}&totalLecture=${data?.length || 0}`;
            };
            const prepareGetListParams = funcs.prepareGetListParams;
            funcs.prepareGetListParams = () => {
                return {
                    ...prepareGetListParams,
                    subjectId: subjectId,
                    size: 40,
                };
            };
            funcs.mappingData = (response) => {
                try {
                    if (response.result === true) {
                        return {
                            data: response?.data?.content || [],
                            total: response?.data?.totalElements,
                        };
                    }
                } catch (error) {
                    return [];
                }
            };
            const onDeleteItemCompleted = funcs.onDeleteItemCompleted;
            funcs.onDeleteItemCompleted = (id) => {
                onDeleteItemCompleted(id);
                handleGetSubjectById(subjectId);
            };
            funcs.additionalActionColumnButtons = () => {
                return {
                    editLecture: (record) => {
                        const isDelelted = record?.lifecycle === LECTURE_LIFECYCLE_DELETE;
                        const hasPerm = mixinFuncs.hasPermission([apiConfig.lecture.update.permissionCode]);
                        return (
                            <BaseTooltip type="edit" objectName={translate.formatMessage(pageOptions.objectName)}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(mixinFuncs.getItemDetailLink(record), {
                                            state: { action: 'edit', prevPath: location.pathname },
                                        });
                                    }}
                                    disabled={!hasPerm || subjectDetail?.status === STATUS_REQUIRED || isDelelted}
                                >
                                    <EditOutlined />
                                </Button>
                            </BaseTooltip>
                        );
                    },
                    deleteLecture: (record) => {
                        const hasPerm = mixinFuncs.hasPermission([apiConfig.lecture.delete.permissionCode]);
                        const isDelelted = record?.lifecycle === LECTURE_LIFECYCLE_DELETE;
                        return (
                            <BaseTooltip type="delete" objectName={translate.formatMessage(pageOptions.objectName)}>
                                <Button
                                    type="link"
                                    style={{ padding: '0' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        mixinFuncs.showDeleteItemConfirm(record.id);
                                        handleGetSubjectById(subjectId);
                                    }}
                                    disabled={!hasPerm || subjectDetail?.status === STATUS_REQUIRED || isDelelted}
                                >
                                    <DeleteOutlined style={{ color: !hasPerm || subjectDetail?.status === STATUS_REQUIRED || isDelelted ? 'gray' : 'red' }} />
                                </Button>
                            </BaseTooltip>
                        );
                    },
                };
            };
        },
    });

    const rowClassNameDefault = (record) => {
        let className = '';
        let lastItem;
        if (record.kind == 1) {
            className += ` ${styles.cursorPoint}`;
        }
        if (record.id === selectedRowKey) {
            className += ` ${styles.highlightRowStyle}`;
            return className;
        } else if (!selectedRowKey) {
            data?.map((item) => {
                if (item.kind === 1) {
                    lastItem = item;
                }
            });
            if (lastItem?.id === record.id) {
                className += ` ${styles.highlightRowStyle}`;
            }
        }
        return className;
    };
    const rowClassName = (record) => {
        let className = '';
        let lastItem;
        if (record.kind == 1) {
            className += ` ${styles.cursorPoint}`;
            className += ` ${styles.highlightRowSection}`;
        }
        if (record?.id == section && record.kind == 1) {
            className += ` ${styles.highlightRowStyle}`;
            return className;
        }
        if (lastItem?.id === record.id) {
            setSection(lastItem?.id);
            className += ` ${styles.highlightRowStyle}`;
        }
        return className;
    };
    const { sortedData, sortColumn, onDragEnd, handleUpdate } = useDragDrop({
        data,
        apiConfig: apiConfig.lecture.updateSort,
        setTableLoading: () => {},
        indexField: 'ordering',
        onUpdated: () => { 
            handleGetSubjectById(subjectId);
            mixinFuncs.getList();
        },
        onError: (err) => {
            if (err.response?.data?.code === 'ERROR-LECTURE-LIBRARY-0004') {
                showErrorMessage('Có video bị khóa hoặc không tồn tại trong khóa học, không thể cập nhật vị trí!');
            } else {
                showErrorMessage('Cập nhật vị trí thất bại!');
            }
            mixinFuncs.getList();
        },
    });

    const lifecycleMap = {
        [LECTURE_LIFECYCLE_CREATED]: { color: 'blue', label: 'Tạo mới' },
        [LECTURE_LIFECYCLE_EDIT]: { color: 'orange', label: 'Chỉnh sửa' },
        [LECTURE_LIFECYCLE_APPROVED]: { color: 'green', label: 'Đã phê duyệt' },
        [LECTURE_LIFECYCLE_DELETE]: { color: 'red', label: 'Đã xóa' },
    };

    const hasPermissions = (permissionCodes) => {
        return mixinFuncs.hasPermission(permissionCodes);
    };

    const hasInvalidLecture = (lectures) => {
        if (!lectures || lectures.length === 0) return true;

        const videoLectures = lectures.filter((lecture) => lecture?.kind === LECTURE_VIDEO);

        if (videoLectures.length === 0) return true;

        return videoLectures.every(
            (lecture) =>
                lecture?.lifecycle === LECTURE_LIFECYCLE_DELETE ||
                lecture?.lectureLibrary?.status !== STATUS_ACTIVE,
        );
    };
    
    const columns = [
        ( profile?.kind == GROUP_KIND_PUBLISHER && subjectDetail?.status != STATUS_REQUIRED ) && sortColumn,
        {
            title: translate.formatMessage(commonMessage.lectureName),
            dataIndex: 'name',

            render: (lectureName, record) => {
                const isVideo = record?.kind === LECTURE_VIDEO;
                const isDeletedOrInactive =
                    record?.lectureLibrary?.status === STATUS_INACTIVE ||
                    record?.lectureLibrary?.status === STATUS_DELETE ||
                    record?.lifecycle === LECTURE_LIFECYCLE_DELETE;

                const isDeleted = record?.lifecycle === LECTURE_LIFECYCLE_DELETE;

                const isDisabled = subjectDetail?.status === STATUS_REQUIRED;

                let styles = {
                    cursor: isDisabled || isDeleted ? 'default' : 'pointer',
                    color: isDeletedOrInactive ? 'red' : (isDisabled ? 'inherit' : '#1890ff'),
                };
                if (profile?.kind == GROUP_KIND_ADMIN) {
                    styles = {
                        ...styles,
                        cursor: 'pointer',
                        color: isDeletedOrInactive ? 'red' : '#1890ff',
                    };
                }

                if (isVideo) {
                    styles = {
                        ...styles,
                        paddingLeft: '30px',
                    };
                } else {
                    styles = {
                        ...styles,
                        textTransform: 'uppercase',
                        fontWeight: 600,
                    };
                }

                const handleClick = (e) => {
                    e.stopPropagation();
                    if ((!isDisabled && !isDeleted) || profile?.kind == GROUP_KIND_ADMIN) {
                        handleLectureNameClick(record);
                    }
                };

                return (
                    <div style={styles}>
                        <span onClick={handleClick}>{lectureName}</span>
                    </div>
                );
            },
        },
        {
            title: translate.formatMessage(commonMessage.video),
            dataIndex: ['kind'],
            width: '120px',
            render: (kind, record) => {
                const isDisabled = (subjectDetail?.status === STATUS_REQUIRED || record?.lifecycle === LECTURE_LIFECYCLE_DELETE || record?.lectureLibrary?.status !== STATUS_ACTIVE) && profile?.kind == GROUP_KIND_PUBLISHER;
                if (kind === LECTURE_VIDEO && mixinFuncs.hasPermission([apiConfig.lectureLibrary.getById.permissionCode])) {
                    return (
                        <BaseTooltip title={"Xem video"}>
                            <Button
                                type="link"
                                style={{ padding: '0' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleVideoClick(record);
                                }}
                                disabled={isDisabled}
                            >
                                <VideoCameraOutlined style={{ color: isDisabled ? 'gray' : 'blue' }}/>
                            </Button>
                        </BaseTooltip>
                    );
                }
                return null;
            },
            align: 'center',  
        },
        {
            title: translate.formatMessage(commonMessage.lifecycle),
            dataIndex: 'lifecycle',
            width: '150px',
            render: (lifecycle, record) => {
                const info = lifecycleMap[lifecycle];

                let icon = null;
                if (record?.kind === LECTURE_VIDEO) {
                    if (record?.lectureLibrary?.status === STATUS_INACTIVE) {
                        icon = (
                            <BaseTooltip title="Video bị khóa">
                                <LockOutlined style={{ color: 'gray' }} /> 
                            </BaseTooltip>
                        );
                    } else if (record?.lectureLibrary?.status === STATUS_DELETE) {
                        icon = (
                            <BaseTooltip title="Video bị xóa">
                                <DeleteOutlined style={{ color: 'gray' }} />
                            </BaseTooltip>
                        );
                    }
                }

                return (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <span style={{ width: 20, textAlign: 'center' }}>
                            {icon}
                        </span>
                        <Tag
                            color={info?.color}
                            style={{
                                display: 'inline-block',
                                minWidth: 100,
                                textAlign: 'center',
                                padding: '2px 0',
                                marginLeft: 4,
                            }}
                        >
                            {info ? info.label : 'Unknown'}
                        </Tag>
                    </div>
                );
            },
            align: 'center',
        },
        mixinFuncs.renderActionColumn(
            {
                editLecture: profile?.kind == GROUP_KIND_PUBLISHER,
                deleteLecture: profile?.kind == GROUP_KIND_PUBLISHER,
            },
            { align: "right", width: '120px' },
        ),
    ];

    useEffect(() => {
        let sectionId = null;
        for (let i = 0; i < data?.length; i++) {
            if (data[i].kind === 1) {
                if (data[i].id === selectedRowKey) {
                    sectionId = data[i].id;
                    break;
                }
                sectionId = data[i].id;
            }
        }
        setSection(sectionId);
        // checkOrdering(data);
    }, [data]);

    useEffect(() => {
        handleGetSubjectById(subjectId);
    }, []);

    const renderNoteTag = () => {
        if (!subjectDetail?.noteLatestRequired) return null;

        const tagColor = subjectDetail?.status === STATUS_REQUIRED ? 'orange' : 'red';

        if (profile?.kind == GROUP_KIND_ADMIN) {
            return (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: tagColor === 'orange' ? '#fff7e6' : '#fff1f0',
                        color: tagColor,
                        border: `1px solid ${tagColor}`,
                        borderRadius: 6,
                        padding: '12px 16px',
                        margin: '0 0 10px 0',
                        fontSize: 14,
                        cursor: 'pointer',
                        gap: 8,
                    }}
                    onClick={() => openHistory()}
                >
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <WarningOutlined style={{ color: tagColor , marginRight: 8 }} />
                        <span style={{ whiteSpace: 'normal', wordBreak: 'break-word', flex: 1 }}>
                            {subjectDetail.noteLatestRequired}
                        </span>
                    </div>
                    <ArrowRightOutlined
                        style={{
                            color: tagColor,
                            fontSize: 18,
                        }}
                    />
                </div>
            );
        }

        return (
            <Tag
                icon={<WarningOutlined />}
                color={subjectDetail?.status === STATUS_REQUIRED ? 'orange' : 'red'}
                style={{ 
                    display: 'block',
                    width: '100%',
                    fontSize: 14, 
                    padding: 12,
                    margin: '0 0 10px 0',
                    whiteSpace: 'normal',   
                    wordBreak: 'break-word',
                }}
            >
                {subjectDetail.noteLatestRequired}
            </Tag>
        );
    };


    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                title={
                    <div style={{ width: "100%" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                            <span style={{ fontWeight: 600, fontSize: 24 }}>
                                {subjectName}
                            </span>
                            <div style={{ display: "flex", gap: 8 }}>
                                {(videoState && (videoState == VIDEO_STATE_IN_PROGRESS || videoState == VIDEO_STATE_COMPLETED)) ? (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.viewVideo)}>
                                        <Button
                                            type="primary"
                                            icon={<PlayCircleOutlined />}
                                            onClick={() => open()}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={!hasPermissions([apiConfig.subject.getById.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>
                                ) : null}
                                {profile?.kind == GROUP_KIND_PUBLISHER && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.mergeVideo)}>
                                        <Button
                                            type="primary"  
                                            icon={<VerticalAlignMiddleOutlined />}
                                            onClick={() => handleMergeVideo(subjectId)}
                                            disabled={videoState == VIDEO_STATE_COMPLETED || videoState == VIDEO_STATE_IN_PROGRESS || hasInvalidLecture(data) || !hasPermissions([apiConfig.subject.mergeVideo.permissionCode])}
                                            style={{
                                                padding: 18,
                                            }}
                                        >
                                        </Button>
                                    </BaseTooltip>
                                )}
                                {(profile?.kind == GROUP_KIND_PUBLISHER && subjectDetail?.status === STATUS_PENDING) && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.requiredSubject)}>
                                        <Button
                                            type="primary"
                                            icon={<SendOutlined />}
                                            onClick={() => {
                                                openRequireSubjectModal();
                                            }}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={subjectDetail?.status === STATUS_REQUIRED || hasInvalidLecture(data) || !(videoState === VIDEO_STATE_COMPLETED || videoState === VIDEO_STATE_IN_PROGRESS) || !hasPermissions([apiConfig.subject.required.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>
                                )}
                                {(profile?.kind == GROUP_KIND_ADMIN && subjectDetail?.status === STATUS_REQUIRED) && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.approve)}>
                                        <Button
                                            type="primary"
                                            icon={<CheckOutlined />}
                                            onClick={() => handleChangeStatus(subjectId, STATUS_ACTIVE)}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={!hasPermissions([apiConfig.subject.changeStatus.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>    
                                )}
                                {(profile?.kind == GROUP_KIND_ADMIN && subjectDetail?.status === STATUS_REQUIRED) && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.reject)}>
                                        <Button
                                            danger
                                            icon={<CloseOutlined />}
                                            onClick={() => { 
                                                setNewStatus(STATUS_REJECTED);
                                                openChangeStatusModal();
                                            }}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={!hasPermissions([apiConfig.subject.changeStatus.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>
                                )}
                                {(profile?.kind == GROUP_KIND_ADMIN && subjectDetail?.status === STATUS_INACTIVE) && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.unlock)}>
                                        <Button
                                            icon={<UnlockOutlined />}
                                            onClick={() => {
                                                handleChangeStatus(subjectId, STATUS_ACTIVE);
                                            }}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={!hasPermissions([apiConfig.subject.changeStatus.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>    
                                )}
                                {(profile?.kind == GROUP_KIND_ADMIN && subjectDetail?.status === STATUS_ACTIVE) && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.lock)}>
                                        <Button
                                            danger
                                            icon={<LockOutlined />}
                                            onClick={() => {
                                                setNewStatus(STATUS_INACTIVE);
                                                openChangeStatusModal();
                                            }}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={!hasPermissions([apiConfig.subject.changeStatus.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>    
                                )}
                                {profile.kind == GROUP_KIND_PUBLISHER && (
                                    <BaseTooltip title={translate.formatMessage(commonMessage.create)}>
                                        <Button
                                            type="primary"
                                            icon={<PlusOutlined />}
                                            onClick={() => {
                                                navigate(mixinFuncs.getCreateLink());
                                            }}
                                            style={{
                                                padding: 18,
                                            }}
                                            disabled={subjectDetail?.status === STATUS_REQUIRED || !hasPermissions([apiConfig.lecture.create.permissionCode])}
                                        >
                                        </Button>
                                    </BaseTooltip>  
                                )}
                            </div>
                        </div>
                        {renderNoteTag()}
                    </div>
                }
                style={{ width: '50vw' }}
                baseTable={
                    <>
                        <DragDropTableV2
                            onDragEnd={onDragEnd}
                            onChange={changePagination}
                            loading={loading}
                            dataSource={sortedData}
                            columns={columns}
                            rowClassName={selectedRowKey !== null ? rowClassName : rowClassNameDefault}
                            onRow={(record) => ({
                                onClick: (e) => {
                                    e.stopPropagation();

                                    if (record.kind === 1) {
                                        setSection(record?.id);
                                        e.stopPropagation();
                                        dispatch(actions.setSelectedRowKey(record.id));
                                    }
                                },
                            })}
                        />
                        {(data?.length > 1 && profile?.kind == GROUP_KIND_PUBLISHER) && (
                            <Button
                                style={{ marginTop: '20px' }}
                                key="submit"
                                htmlType="submit"
                                type="primary"
                                onClick={handleUpdate}
                                disabled={subjectDetail?.status === STATUS_REQUIRED || profile?.kind != GROUP_KIND_PUBLISHER || hasInvalidLecture(data)}
                                icon={<SaveOutlined />}
                            >
                                Cập nhật vị trí
                            </Button>
                        )}
                    </>
                }
            />
            <ChangeStatusSubjectModal
                open={openedChangeStatusModal}
                close={closeChangeStatusModal}
                onSubmit={(note) => {
                    handleChangeStatus(subjectId, newStatus, note);
                }}
                title="Từ chối Khóa học"
                isSubmitting={loadingChangeStatus}
            />
            <RequireSubjectModal
                open={openedRequireSubjectModal}
                close={closeRequireSubjectModal}
                onSubmit={(note) => {
                    handleRequiredSubject(subjectId, note);
                }}
                isSubmitting={loadingRequireSubject}
            />
            <SubjectHistoryModal open={historyOpened} onCancel={closeHistory} subjectId={subjectId} />
            <VideoBookModal open={opened} onCancel={close} link={`${portalUrl}verify/${subjectId}?accessToken=${userAccessToken}`} />
        </PageWrapper>
    );
};

export default LectureListPage;
