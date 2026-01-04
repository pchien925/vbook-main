import PageWrapper from '@components/common/layout/PageWrapper';
import apiConfig from '@constants/apiConfig';
import useSaveBase from '@hooks/useSaveBase';
import useTranslate from '@hooks/useTranslate';
import React from 'react';
import { generatePath, useParams } from 'react-router-dom';
import SubjectForm from './SubjectForm';
import routes from './routes';
import { showErrorMessage } from '@services/notifyService';
import { commonMessage } from '@locales/intl';


const SubjectSavePage = ({ pageOptions }) => {
    const subjectId = useParams();
    const translate = useTranslate();
    const { detail, mixinFuncs, loading, setIsChangedFormValues, isEditing, title } = useSaveBase({
        apiConfig: {
            getById: apiConfig.subject.getById,
            create: apiConfig.subject.create,
            update: apiConfig.subject.update,
        },  
        options: {
            getListUrl: pageOptions.listPageUrl,
            objectName: translate.formatMessage(pageOptions.objectName)?.toLowerCase(),
        },
        override: (funcs) => {
            funcs.onSaveError = (err) => {
                if (err.code === 'ERROR-SUBJECT-ERROR-0001') {
                    showErrorMessage('Khóa học đã tồn tại');
                    mixinFuncs.setSubmit(false);
                } else  if (err.code === 'ERROR-SUBJECT-ERROR-0003') {
                    showErrorMessage('Bạn không thể cập nhật Khóa học');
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
            routes={pageOptions.renderBreadcrumbs(commonMessage, translate, title)}
            title={title}
        >
            <SubjectForm
                setIsChangedFormValues={setIsChangedFormValues}
                dataDetail={detail ? detail : {}}
                formId={mixinFuncs.getFormId()}
                isEditing={isEditing}
                actions={mixinFuncs.renderActions()}
                onSubmit={mixinFuncs.onSave}
            />
        </PageWrapper>
    );
};

export default SubjectSavePage;
