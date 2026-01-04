import React, { useState } from 'react';
import apiConfig from '@constants/apiConfig';
import routes from '../routes';
import PageWrapper from '@components/common/layout/PageWrapper';

import useTranslate from '@hooks/useTranslate';
import useSaveBase from '@hooks/useSaveBase';
import { generatePath, useLocation, useNavigate, useParams } from 'react-router-dom';
import { defineMessages } from 'react-intl';
import { commonMessage } from '@locales/intl';
import { STATUS_ACTIVE } from '@constants';
import LectureLibraryForm from './lectureLibraryForm';
import { showErrorMessage } from '@services/notifyService';

const message = defineMessages({
    objectName: 'Thư viện video',
});

const LectureLibrarySavePage = () => {
    const translate = useTranslate();
    const lectureId = useParams();
    const [pathUrl, setPathUrl] = useState();
    const [disabled, setDisabled] = useState();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const subjectName = queryParams.get('subjectName');
    const { detail, onSave, mixinFuncs, setIsChangedFormValues, isEditing, errors, loading, title } = useSaveBase({
        apiConfig: {
            getById: apiConfig.lectureLibrary.getById,
            create: apiConfig.lectureLibrary.create,
            update: apiConfig.lectureLibrary.update,
        },
        options: {
            getListUrl: generatePath(routes.lectureLibraryListPage.path),
            objectName: translate.formatMessage(message.objectName),
        },
        override: (funcs) => {
            funcs.prepareUpdateData = (data) => {
                return {
                    ...data,
                    id: detail.id,
                    content: detail?.relativeContentPath,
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
                return generatePath(routes.lectureLibraryListPage.path);
            };
            funcs.onSaveError = (err) => {
                if (err.response?.data?.code === 'ERROR-LECTURE-LIBRARY-0003') {
                    showErrorMessage('Bạn không thể cập nhật thư viện video');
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
            routes={[
                {
                    breadcrumbName: translate.formatMessage(commonMessage.lectureLibrary),
                    path: generatePath(routes.lectureLibraryListPage.path),
                },
                { breadcrumbName: title },
            ]}
            title={title}
        >
            <LectureLibraryForm
                subjectId={lectureId.subjectId}
                formId={mixinFuncs.getFormId()}
                actions={mixinFuncs.renderActions()}
                dataDetail={detail ? detail : {}}
                onSubmit={onSave}
                setIsChangedFormValues={setIsChangedFormValues}
                isError={errors}
                isEditing={isEditing}
                pathUrl={pathUrl}
                setPathUrl={setPathUrl}
                loadingVideo={disabled}
            />
        </PageWrapper>
    );
};
export default LectureLibrarySavePage;
