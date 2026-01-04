import { Button, Card, Col, Divider, Input, Modal, Row, Select, Space } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import TextField from '@components/common/form/TextField';
import { defineMessages, FormattedMessage } from 'react-intl';
import { BaseForm } from '@components/common/form/BaseForm';
import { lectureKindOptions } from '@constants/masterData';
import useFetch from '@hooks/useFetch';
import apiConfig from '@constants/apiConfig';
import { useSelector } from 'react-redux';
import { PlusOutlined } from '@ant-design/icons';
import { selectedRowKeySelector } from '@selectors/app';
import { commonMessage } from '@locales/intl';
import { convertRTE, replaceURLPlaceholder } from '@utils';
import { AppConstants, urlVariable } from '@constants';
import UploadVideoProcessField from '@components/common/form/entry/UploadVideoProcessField';
import VideoJsPlayer from '@components/common/form/VideoJsPlayer/VideoJsPlayer';
import RichTextField from '@components/common/form/RichTextField';
import AutoCompleteField from '@components/common/form/AutoCompleteField';

const message = defineMessages({
    description: 'Nội dung bài giảng',
    kind: 'Loại bài giảng',
    shortDescription: 'Mô tả Ngắn',
    urlDocument: 'Đường dẫn tài liệu',
    subjectId: 'Mã Khóa học',
    ok: 'Có',
    cancel: 'Hủy',
    tag: 'Tag',
});

const LectureLibraryForm = ({
    loadingVideo,
    isEditing,
    formId,
    actions,
    dataDetail,
    onSubmit,
    setIsChangedFormValues,
    subjectId,
    subjectIdName,
}) => {
    const translate = useTranslate();
    const lectureKindValues = translate.formatKeys(lectureKindOptions, ['label']);
    const selectedRowKey = useSelector(selectedRowKeySelector);
    const queryParameters = new URLSearchParams(window.location.search);
    const totalLecture = queryParameters.get('totalLecture');
    const [videoUrl, setVideoUrl] = useState(null);
    const { execute: executeOrdering } = useFetch(apiConfig.lecture.updateSort);
    const [isDisabled, setIsDisabled] = useState(false);
    const [kindValue, setKindValue] = useState();
    const [isVideoDeleted, setIsVideoDeleted] = useState();
    const { execute: executeDelete } = useFetch(apiConfig.file.delete);
    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });
    const [kind, setLectureKind] = useState();
    const { data } = useFetch(apiConfig.lecture.getList, {
        immediate: true,
        pathParams: {
            subjectId: subjectId,
        },
    });
    const dataLectureBySubject = data?.data?.content;
    const dataSort = dataLectureBySubject && dataLectureBySubject.sort((a, b) => a.ordering - b.ordering);

    const handleSubmit = (values) => {
        const tags = form.getFieldValue('tag');
        values.tag = Array.isArray(tags) ? tags.join(';') : tags;

        values.subjectId = subjectId;
        values.status = 1;
        values.kind = kind;
        values.description = convertRTE(values.description, urlVariable);

        return mixinFuncs.handleSubmit({ ...values, content: videoUrl, categoryId: values.category.id });
    };

    const VideoPlayer = useCallback(() => {
        if (!dataDetail) return <></>;
        return <VideoJsPlayer source={`${dataDetail?.videoUrl}`} />;
    }, [dataDetail]);

    const handleDeleteVideo = () => {
        Modal.confirm({
            title: 'Bạn muốn xóa video này?',
            onOk: handleConfirmDelete,
            centered: true,
            zIndex: 10000,
            okText: translate.formatMessage(message.ok),
            cancelText: translate.formatMessage(message.cancel),
        });
    };

    const handleConfirmDelete = () => {
        try {
            setIsVideoDeleted(true);
            form.setFieldValue({ content: '' });
        } catch (error) {
            console.error('Error deleting video:', error);
        }
    };

    useEffect(() => {
        if (dataDetail) {
            dataDetail.status = 1;
            dataDetail.subjectId = subjectId;
            dataDetail.subjectIdName = subjectIdName;

            if (!isEditing && totalLecture == 0) {
                dataDetail.kind = lectureKindValues[0].value;
            }

            form.setFieldsValue({
                ...dataDetail,
                kind: dataDetail.kind,
                description: replaceURLPlaceholder(dataDetail.description, urlVariable),
                fullName: dataDetail.subject?.author?.fullName,
            });

            setVideoUrl(dataDetail.content);
            setLectureKind(dataDetail.kind);
        }
    }, [dataDetail]);
    
    const [options, setOptions] = useState([]);
    const [name, setName] = useState('');
    const inputRef = useRef(null);

    const onNameChange = (event) => {
        setName(event.target.value);
    };

    const handleSearch = async (value) => {
        if (value) {
            const response = await apiConfig.lectureLibrary.autocompleteTag({ tag: value });
            if (response.data) {
                const apiOptions = response.data.map((item) => ({ value: item, label: item }));
                setOptions(apiOptions);
            }
        } else {
            setOptions([]);
        }
    };

    const addItem = (e) => {
        e.preventDefault();
        const newItems = [...form.getFieldValue('tag'), name];
        form.setFieldsValue({ tag: newItems });
        setName('');
        setTimeout(() => {
            inputRef.current?.focus();
        }, 0);
    };

    const handleChange = (value) => {
        form.setFieldsValue({ tag: value });
    };

    return (
        <BaseForm formId={formId} onFinish={handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card>
                <Row gutter={16}>
                    <Col span={24}>
                        <TextField
                            label={translate.formatMessage(commonMessage.lectureLibraryName)}
                            required
                            name="name"
                        />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <AutoCompleteField
                            required
                            label={<FormattedMessage defaultMessage="Danh mục" />}
                            name={["category", "id"]}
                            apiConfig={apiConfig.category.autocomplete}
                            mappingOptions={(item) => ({ value: item.id, label: item.name })}
                            initialSearchParams={{ kind: 1 }}
                            searchParams={(text) => ({ fullName: text })}
                        />
                    </Col>
                </Row>
                {!isEditing && !isVideoDeleted && (
                    <Row gutter={16}>
                        <Col span={24}>
                            <UploadVideoProcessField
                                required
                                label="Tải video"
                                name="content"
                                objectName="video"
                                setIsChange={setIsChangedFormValues}
                                onChange={(filePath) => setVideoUrl(filePath)}
                                options={{ type: 'DOCUMENT', subjectId: subjectId }}
                                isEditing={isEditing}
                            />
                        </Col>
                    </Row>
                )}
                {isEditing && isVideoDeleted && (
                    <Row gutter={24}>
                        <Col span={24}>
                            <UploadVideoProcessField
                                required
                                label="Tải video"
                                name="content"
                                objectName="video"
                                setIsChange={setIsChangedFormValues}
                                onChange={(filePath) => setVideoUrl(filePath)}
                                options={{ type: 'DOCUMENT', subjectId: subjectId }}
                                isEditing={isEditing}
                            />
                        </Col>
                    </Row>
                )}
                {isEditing && !isVideoDeleted && (
                    <>
                        <Row gutter={16}>
                            <Col span={24}>
                                <VideoJsPlayer source={`${dataDetail?.content}`} height={'423px'} />
                            </Col>
                        </Row>
                        <Row style={{ height: '20px' }} />
                    </>
                )}
                <Row gutter={16}>
                    <Col span={24}>
                        <TextField name="urlDocument" label={translate.formatMessage(message.urlDocument)} />
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={24}>
                        <TextField
                            name="shortDescription"
                            label={translate.formatMessage(message.shortDescription)}
                            type="textarea"
                        />
                    </Col>
                </Row>
                <RichTextField label="Nội dung" name="description" style={{ height: 300, marginBottom: 60 }} />
                <Row gutter={16}>
                    <Col span={24}>
                        <AutoCompleteField
                            mode="tags"
                            style={{ width: '100%', marginBottom: '20px' }}
                            placeholder={translate.formatMessage(message.tag)}
                            onChange={(value) => {
                                handleChange(value);
                                const firstTag = Array.isArray(value) ? value[0] : value;
                                form.setFieldsValue({ tag: firstTag });
                            }}
                            value={form.getFieldValue('tag')}
                            name="tag"
                            apiConfig={apiConfig.lectureLibrary.autocompleteTag}
                            mappingOptions={(item) => ({ value: item, label: item })}
                            initialSearchParams={{ kind: 1 }}
                            searchParams={(text) => ({ tag: text })}
                            onSearch={handleSearch}
                            dropdownRender={(menu) => (
                                <>
                                    {menu}
                                    <Divider style={{ margin: '8px 0' }} />
                                    <Space style={{ padding: '0 8px 4px' }}>
                                        <Input
                                            placeholder="Please enter item"
                                            ref={inputRef}
                                            value={name}
                                            onChange={onNameChange}
                                            onKeyDown={(e) => e.stopPropagation()}
                                        />
                                        <Button type="text" icon={<PlusOutlined />} onClick={addItem}>
                                            Add item
                                        </Button>
                                    </Space>
                                </>
                            )}
                        >
                            {(Array.isArray(form.getFieldValue('tag')) ? form.getFieldValue('tag') : []).map((tag) => (
                                <Select.Option key={tag} value={tag}>
                                    {tag}
                                </Select.Option>
                            ))}
                            {options.map((option) => (
                                <Select.Option key={option.value} value={option.value}>
                                    {option.label}
                                </Select.Option>
                            ))}
                        </AutoCompleteField>
                    </Col>
                </Row>
                <div className="footer-card-form">{actions}</div>
            </Card>
        </BaseForm>
    );
};

export default LectureLibraryForm;
