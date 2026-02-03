// src/components/ResizableLayout.tsx
// 可调整大小的三栏布局组件

import React, { useState, useRef, useEffect } from 'react';

interface ResizableLayoutProps {
  sidebar: React.ReactNode;
  mainPanel: React.ReactNode;
}

export const ResizableLayout: React.FC<ResizableLayoutProps> = ({
  sidebar,
  mainPanel
}) => {
  // 侧边栏默认 20%
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem('layout-sidebar-width');
    return saved ? parseFloat(saved) : 20;
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);
  const [hoveredHandle, setHoveredHandle] = useState(false);

  // 保存宽度到 localStorage
  useEffect(() => {
    localStorage.setItem('layout-sidebar-width', sidebarWidth.toString());
  }, [sidebarWidth]);

  // 开始拖拽
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setStartX(e.clientX);
    setStartWidth(sidebarWidth);
  };

  // 拖拽过程中
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const containerWidth = containerRef.current.offsetWidth;
      const deltaX = e.clientX - startX;
      const deltaPercent = (deltaX / containerWidth) * 100;

      // 拖拽侧边栏，限制在 15% - 40% 之间
      const newWidth = Math.max(15, Math.min(40, startWidth + deltaPercent));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, startX, startWidth]);

  // 计算主面板的宽度（剩余空间）
  const mainPanelWidth = 100 - sidebarWidth;

  return (
    <div
      ref={containerRef}
      style={{
        ...styles.container,
        cursor: isDragging ? 'col-resize' : 'default'
      }}
    >
      {/* 侧边栏 */}
      <div
        style={{
          ...styles.panel,
          width: `${sidebarWidth}%`,
          minWidth: '200px'
        }}
      >
        {sidebar}
      </div>

      {/* 拖拽手柄 */}
      <div
        style={{
          ...styles.resizeHandle,
          backgroundColor: hoveredHandle || isDragging ? '#d0d0d0' : 'transparent'
        }}
        onMouseDown={handleMouseDown}
        onMouseEnter={() => setHoveredHandle(true)}
        onMouseLeave={() => setHoveredHandle(false)}
      >
        <div
          style={{
            ...styles.resizeBar,
            backgroundColor: hoveredHandle || isDragging ? '#1890ff' : '#e0e0e0'
          }}
        />
      </div>

      {/* 主面板 */}
      <div
        style={{
          ...styles.panel,
          width: `${mainPanelWidth}%`,
          flex: 1
        }}
      >
        {mainPanel}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    width: '100%',
    height: '100vh',
    backgroundColor: '#fff',
    overflow: 'hidden',
    position: 'relative'
  },
  panel: {
    height: '100%',
    overflow: 'hidden',
    flexShrink: 0
  },
  resizeHandle: {
    width: '6px',
    height: '100%',
    cursor: 'col-resize',
    position: 'relative',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s'
  },
  resizeBar: {
    width: '2px',
    height: '100%',
    transition: 'background-color 0.2s'
  }
};
