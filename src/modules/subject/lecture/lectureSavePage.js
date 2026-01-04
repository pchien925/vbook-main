import React, { useState } from 'react';
import apiConfig from '@constants/apiConfig';
import routes from '../routes';
import PageWrapper from '@components/common/layout/PageWrapper';
import LectureForm from './lectureForm';
import useTranslate from '@hooks/useTranslate';
import useSaveBase from '@hooks/useSaveBase';
import { generatePath, useParams } from 'react-router-dom';
import { commonMessage } from '@locales/intl';
import { STATUS_ACTIVE } from '@constants';
import useQueryParams from '@hooks/useQueryParams';
import { showErrorMessage } from '@services/notifyService';

const LectureSavePage = ({ pageOptions }) => {
    const translate = useTranslate();
    const { subjectId } = useParams();
    const { params } = useQueryParams();
    const subjectName = params.get('subjectName');
    const videoState = params.get('videoState');

    const { detail, onSave, mixinFuncs, setIsChangedFormValues, isEditing, loading, title } = useSaveBase({
        apiConfig: {
            getById: apiConfig.lecture.getById,
            create: apiConfig.lecture.create,
            update: apiConfig.lecture.update,
        },
        options: {
            getListUrl: pageOptions.listPageUrl.replace(':subjectId', subjectId)+`?subjectName=${subjectName}`,
            objectName: translate.formatMessage(pageOptions.objectName)?.toLowerCase(),
        },
        override: (funcs) => {
            funcs.prepareUpdateData = (data) => {
                return {
                    ...data,
                    id: detail.id,
                };
            };
            funcs.prepareCreateData = (data) => {
                return {
                    ...data,
                    status: STATUS_ACTIVE,
                };
            };
            funcs.mappingData = (data) => {
                return {
                    ...data.data,
                    status: STATUS_ACTIVE,
                };
            };
            funcs.getListUrl = () => {
                return generatePath(routes.lectureListPage.path, { subjectId }) + `?subjectName=${subjectName}`;
            };
            funcs.onSaveError = (err) => {
                const errorCode = err?.response?.data?.code;
                if (errorCode === 'ERROR-LECTURE-LIBRARY-0004') {
                    showErrorMessage('Video trong bài giảng đã bị khóa hoặc không tồn tại!');
                    mixinFuncs.setSubmit(false);
                } else {
                    mixinFuncs.handleShowErrorMessage(err, showErrorMessage);
                    mixinFuncs.setSubmit(false);
                }
            };
        },
    });

    return (
        <PageWrapper
            loading={loading}
            routes={pageOptions.renderBreadcrumbs(commonMessage, translate, title, { subjectId, subjectName, videoState })}
            title={title}
        >
            <LectureForm
                formId={mixinFuncs.getFormId()}
                actions={mixinFuncs.renderActions()}
                dataDetail={detail ? detail : {}}
                onSubmit={onSave}
                setIsChangedFormValues={setIsChangedFormValues}
                isEditing={isEditing}
            />
            
        </PageWrapper>
    );
};
export default LectureSavePage;
