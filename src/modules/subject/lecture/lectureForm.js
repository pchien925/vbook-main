import { Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react';
import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import TextField from '@components/common/form/TextField';
import { BaseForm } from '@components/common/form/BaseForm';
import SelectField from '@components/common/form/SelectField';
import { lectureKindOptions } from '@constants/masterData';
import apiConfig from '@constants/apiConfig';
import { GROUP_KIND_ADMIN, KIND_ADMIN, LECTURE_SECTION, LECTURE_VIDEO, urlVariable } from '@constants';
import { commonMessage } from '@locales/intl';
import { convertRTE } from '@utils';
import VideoJsPlayer from '@components/common/form/VideoJsPlayer/VideoJsPlayer';
import AutoCompleteField from '@components/common/form/AutoCompleteField';
import { useWatch } from 'antd/es/form/Form';
import { useParams } from 'react-router-dom';
import useQueryParams from '@hooks/useQueryParams';
import useAuth from '@hooks/useAuth';

const LectureForm = ({ isEditing, formId, actions, dataDetail, onSubmit, setIsChangedFormValues }) => {
    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    const translate = useTranslate();
    const lectureKindValues = translate.formatKeys(lectureKindOptions, ['label']);
    const { params } = useQueryParams();
    const totalLecture = params.get('totalLecture');
    const { subjectId } = useParams();
    const kindWatch = useWatch('kind', form);
    const [videoUrl, setVideoUrl] = useState(null);
    const { profile } = useAuth();

    const isAdmin = profile?.kind == GROUP_KIND_ADMIN;

    const handleSubmit = (values) => {
        values.description = convertRTE(values.description, urlVariable);
        return mixinFuncs.handleSubmit({ ...values, subjectId, ordering: dataDetail?.ordering || totalLecture || 0 });
    };

    useEffect(() => {
        const initialVideoUrl = isEditing && dataDetail?.lectureLibrary?.content ? dataDetail.lectureLibrary.content : null;
        form.setFieldsValue({
            ...dataDetail,
            lectureLibraryId: dataDetail?.lectureLibrary?.id,
            kind: !isEditing && totalLecture == 0 ? LECTURE_SECTION : dataDetail.kind,
        });
        setVideoUrl(initialVideoUrl);
    }, [dataDetail]);

    return (
        <BaseForm formId={formId} onFinish={handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card>
                <Row gutter={16}>
                    <Col span={12}>
                        <SelectField
                            required
                            name="kind"
                            label={translate.formatMessage(commonMessage.lectureKind)}
                            allowClear={false}
                            options={lectureKindValues}
                            disabled={totalLecture == 0 || isAdmin}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField label={translate.formatMessage(commonMessage.lectureName)} required name="name" disabled={isAdmin} />
                    </Col>
                </Row>
                {kindWatch === LECTURE_VIDEO && videoUrl && (
                    <Row gutter={16}>
                        <Col span={24}>
                            <VideoJsPlayer source={videoUrl} height={'423px'} />
                        </Col>
                    </Row>
                )}
                <Row style={{ height: '20px' }} />
                {kindWatch === LECTURE_VIDEO && (
                    <Col span={12}>
                        <AutoCompleteField
                            required
                            label={translate.formatMessage(commonMessage.lectureLibrary)}
                            name="lectureLibraryId"
                            apiConfig={apiConfig.lectureLibrary.autocomplete}
                            mappingOptions={(item) => ({ label: item.name, value: item.id, content: item.content })}
                            searchParams={(text) => ({ name: text })}
                            allowClear={false}
                            initialSearchParams={{ 
                                size: 10, 
                                page: 0,
                                requiredId: dataDetail?.lectureLibrary?.id,
                            }}
                            onChange={(_, option) => {
                                setVideoUrl(option?.content || null);
                                form.setFieldValue('name', option.label);
                            }}
                            disabled={isAdmin}
                        />
                    </Col>
                )}
                {!isAdmin && <div className="footer-card-form">{actions}</div>}
            </Card>
        </BaseForm>
    );
};

export default LectureForm;
