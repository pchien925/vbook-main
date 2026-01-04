import { Button, Form, Tooltip } from 'antd';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useFormField from '@hooks/useFormField';
import ReactQuill, { Quill } from 'react-quill'; // ES6
import 'react-quill/dist/quill.snow.css'; // ES6
import useFetch from '@hooks/useFetch';
import apiConfig from '@constants/apiConfig';
import ImageResize from 'quill-image-resize-module-react';
import QuillImageDropAndPaste from 'quill-image-drop-and-paste';
import { AppConstants } from '@constants';
import RichTextModal from './Modal/RichTextModal';
import ReactDOM from 'react-dom';
import { EyeOutlined } from '@ant-design/icons';

ReactQuill.Quill.register('modules/imageDropAndPaste', QuillImageDropAndPaste);
Quill.register('modules/imageResize', ImageResize);
const AlignStyle = ReactQuill.Quill.import('attributors/style/align');
ReactQuill.Quill.register(AlignStyle, true);
function Counter(quill, options) {
    const container = document.querySelector(options.container);
    quill.on(Quill.events.TEXT_CHANGE, () => {
        const text = quill.getText();
        if (options.maxLength) {
            container.innerText = 'Remaining characters: ' + `${options.maxLength - text.length}` + ' characters';
        }
    });
}

Quill.register('modules/counter', Counter);
const Parchment = Quill.import('parchment');

const customFontFamilyAttributor = new Parchment.Attributor.Style('custom-family-attributor', 'font-family');
const customSizeAttributor = new Parchment.Attributor.Style('custom-size-attributor', 'font-size');
const customColorAttributor = new Parchment.Attributor.Style('custom-color-attributor', 'color');

const ListItemBlot = Quill.import('formats/list/item');

const sizeConfig = {
    small: '12px',
    normal: '16px',
    large: '24px',
    huge: '40px',
};
class CustomListItem extends ListItemBlot {
    optimize(context) {
        super.optimize(context);

        if (this.children.length >= 1) {
            const child = this.children.head;
            const attributes = child?.attributes?.attributes;

            if (attributes) {
                for (const key in attributes) {
                    const element = attributes[key];
                    let name = element.attrName;
                    var value = element.value(child.domNode);
                    if (name === 'size') {
                        value = sizeConfig[value] || '16px';
                    }
                    if (name === 'color') super.format('custom-color-attributor', value);
                    else if (name === 'font-family') super.format('custom-family-attributor', value);
                    else if (name === 'size') super.format('custom-size-attributor', value);
                }
            }
            // else {
            //     super.format('custom-color-attributor', false);
            //     super.format('custom-family-attributor', false);
            //     super.format('custom-size-attributor', false);
            // }
        }
    }
}

Quill.register(customColorAttributor, true);
Quill.register(customFontFamilyAttributor, true);
Quill.register(customSizeAttributor, true);
Quill.register(CustomListItem, true);

function getLoader() {
    const div = document.createElement('div');
    div.className = 'loader-container';
    div.innerHTML = "<div class='loader'>Loading...</div>";
    return div;
}

const formats = [
    'header',
    'font',
    'size',
    'color',
    'background',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'align',
    'list',
    'bullet',
    'indent',
    'image',
];


const RichTextField = (props) => {
    const {
        label,
        disabled,
        name,
        required,
        style,
        labelAlign,
        formItemProps,
        uploadImageApi = apiConfig.file.upload,
        showModal = false,
        value, 
        onChange, 
    } = props;

    const quillRef = useRef();
    const [modalVisible, setModalVisible] = useState(false);
    const [modalForm] = Form.useForm();
    const [modalValue, setModalValue] = useState('');

    const { execute: executeUploadImage } = useFetch(uploadImageApi);

    const imageHandler = useCallback(() => {
        const selectLocalImage = () => {
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('accept', 'image/png, image/gif, image/jpeg, image/bmp, image/x-icon');
            input.click();

            // Listen upload local image and save to server
            input.onchange = () => {
                const file = input.files[0];

                // file type is only image.
                if (/^image\//.test(file.type)) {
                    uploadToServer(file);
                } else {
                    console.warn('You could only upload images.');
                }
            };
        };
        selectLocalImage();
    }, []);
    const uploadToServer = (file) => {
        executeUploadImage({
            data: {
                type: 'AVATAR',
                file: file,
            },
            onCompleted: ({ data }) => {
                insertToEditor(AppConstants.contentRootUrl + data.filePath);
            },
            onError: (err) => {
                console.log(err);
                console.warn('Upload image error  rich text field !!');
            },
        });
    };

    const insertToEditor = (url) => {
        const editor = quillRef.current.getEditor();

        editor.focus();

        const range = editor.getSelection();

        const index = range ? range.index : editor.getLength();

        console.log('Inserted image at:', range, url);
        editor.insertEmbed(index, 'image', url);
    };

    const customButtonHandler = useCallback(() => {
        const editor = quillRef.current?.getEditor();
        const html = editor?.root.innerHTML || '';
        console.log('html', html);
        setModalValue(html);
        setModalVisible(true);
    }, []);

    useEffect(() => {
        if (!showModal) return;
        const toolbar = quillRef.current?.getEditor()?.getModule('toolbar')?.container;
        if (!toolbar) return;

        const customBtn = toolbar.querySelector('.ql-custom-button');
        if (customBtn) {
            customBtn.innerHTML = '';

            ReactDOM.render(
                <Tooltip title="Mở rộng" placement="bottom">
                    <EyeOutlined style={{ fontSize: 16, color: '#1677ff' }} />
                </Tooltip>,
                customBtn,
            );
        }
    }, []);
    const handleModalOk = (customHTML) => {
        const editor = quillRef.current?.getEditor();
        if (editor) {
            editor.setText('');
            editor.clipboard.dangerouslyPasteHTML(0, customHTML);
            editor.setSelection(editor.getLength(), 0);
        }

        setModalVisible(false);
        modalForm.resetFields();
    };

    const handleModalCancel = () => {
        setModalVisible(false);
        modalForm.resetFields();
    };

    const modules = useMemo(() => {
        return {
            toolbar: {
                container: [
                    [{ header: [1, 2, 3, false] }],
                    [{ color: [] }, { background: [] }],
                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                    [{ align: '' }, { align: 'center' }, { align: 'right' }, { align: 'justify' }],
                    [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
                    ['image'],
                    ['clean'],
                    ['custom-button'],
                ],
                handlers: {
                    image: imageHandler,
                    ...(showModal ? { 'custom-button': customButtonHandler } : {}),
                },
            },
            imageDropAndPaste: {
                handler: imagePastHandler,
            },
            clipboard: {
                matchVisual: false,
            },
        };
    }, []);

    const { rules } = useFormField(props);

    async function imagePastHandler(imageDataUrl, type, imageData) {
        const file = imageData.toFile();
        if (file) uploadToServer(file);
    }

    return (
        <>
            <RichTextModal
                open={modalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                initialValue={modalValue}
                title="Chèn nội dung chi tiết"
            />
            <Form.Item
                {...formItemProps}
                required={required}
                labelAlign={labelAlign}
                name={name}
                label={label}
                rules={rules}
                initialValue=""
            >
                <ReactQuill style={style} formats={formats} modules={modules} readOnly={disabled} ref={quillRef} value={value} onChange={onChange}/>
            </Form.Item>
        </>
    );
};

export const removeBaseURL = (data) => {
    let imgArray = data?.replaceAll(AppConstants.contentRootUrl, '');
    imgArray = imgArray?.replaceAll('src="', 'src="{{baseURL}}');
    return imgArray;
};

export const insertBaseURL = (data) => {
    const imgArray = data?.replaceAll('{{baseURL}}', `${AppConstants.contentRootUrl}`);

    return imgArray;
};

export default RichTextField;
