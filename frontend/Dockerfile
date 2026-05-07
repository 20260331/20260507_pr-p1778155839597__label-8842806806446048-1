# 赛博消消乐 - 前端 Dockerfile
# 纯静态文件，使用 nginx 托管

FROM nginx:alpine

# 设置 UTF-8 编码
ENV LANG=C.UTF-8
ENV LC_ALL=C.UTF-8

# 复制静态文件
COPY . /usr/share/nginx/html/

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 删除不需要的文件
RUN rm -f /usr/share/nginx/html/Dockerfile \
    && rm -f /usr/share/nginx/html/nginx.conf

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
