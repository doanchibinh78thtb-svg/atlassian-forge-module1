import React, { useState, useEffect } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  Inline,
  Tag,
  StatusLozenge,
  Spinner,
  SectionMessage,
} from '@forge/react';
import { useProductContext, invoke } from '@forge/bridge';

const formatDate = (isoString) => {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleDateString('vi-VN');
};

const getStatusAppearance = (statusName) => {
  const name = statusName?.toLowerCase() ?? '';
  if (name.includes('done') || name.includes('success')) return 'success';
  if (name.includes('progress')) return 'inprogress';
  return 'default';
};

const IssueInfoPanel = () => {
  const context = useProductContext();
  const [issueData, setIssueData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!context) return;

    const issueKey = context.extension.issue.key;

    invoke('getIssueDetails', { issueKey })
      .then((data) => {
        setIssueData(data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Lỗi không xác định');
        setIsLoading(false);
      });
  }, [context]);

  if (isLoading) {
    return (
      <Stack alignInline="center">
        <Spinner size="medium" />
        <Text>Đang lấy thông tin từ Jira...</Text>
      </Stack>
    );
  }

  if (error) {
    return (
      <SectionMessage appearance="error" title="Lỗi tải dữ liệu">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }

  return (
    <Stack space="space.200">
      <Heading as="h4">Mã Issue: {issueData.key}</Heading>
      <Text><Strong>Tóm tắt:</Strong> {issueData.summary}</Text>
      
      <Inline space="space.100" alignBlock="center">
        <Text>Trạng thái:</Text>
        <StatusLozenge 
          text={issueData.status} 
          appearance={getStatusAppearance(issueData.status)} 
        />
      </Inline>

      <Inline space="space.100" alignBlock="center">
        <Text>Độ ưu tiên:</Text>
        <Tag text={issueData.priority} color="standard" />
      </Inline>

      <Text>Người phụ trách: {issueData.assignee}</Text>
      <Text>Ngày tạo: {formatDate(issueData.created)}</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <IssueInfoPanel />
  </React.StrictMode>
);