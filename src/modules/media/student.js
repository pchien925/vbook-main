import PageWrapper from '@components/common/layout/PageWrapper';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import routes from '@routes';
import React from 'react';
import { useParams } from 'react-router-dom';
import VideoNotesStudent from './VideoNoteStudent';

const MediaNoteStudent = () => {
    const translate = useTranslate();
    const params = useParams();
    return (
        <PageWrapper
            routes={[
                { breadcrumbName: translate.formatMessage(commonMessage.subject), path: routes.subjectListPage.path },
                {
                    breadcrumbName: translate.formatMessage(commonMessage.lecture),
                    path: routes.subjectListPage.path + `/lecture/${params.subjectId}?subjectName=${params.subjectName}`,
                },
                { breadcrumbName: 'Student' },
            ]}
        >
            <VideoNotesStudent />
        </PageWrapper>
    );
};

export default MediaNoteStudent;
