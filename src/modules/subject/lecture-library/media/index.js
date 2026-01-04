import PageWrapper from '@components/common/layout/PageWrapper';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import routes from '@routes';
import React from 'react';
import VideoNotes from './VideoNote';
import useQueryParams from '@hooks/useQueryParams';
import { useParams } from 'react-router-dom';

const MediaNote = ({ pageOptions }) => {
    const translate = useTranslate();
    const { subjectId } = useParams();
    const { params } = useQueryParams();
    const subjectName = params.get('subjectName');
    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate, translate.formatMessage(commonMessage.media), { subjectId, subjectName })}>
            <VideoNotes />
        </PageWrapper>
    );
};

export default MediaNote;
