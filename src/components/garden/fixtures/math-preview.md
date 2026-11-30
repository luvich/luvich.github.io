## Một mẫu trình bày toán học

Đây chỉ là bản kiểm thử component, không phải bài viết hay nội dung của một series.

:::definition{#def-linear title="Ánh xạ tuyến tính"}
Ánh xạ $T:V\to W$ là tuyến tính nếu với mọi $u,v\in V$ và mọi vô hướng $a,b$,

$$
T(au+bv)=aT(u)+bT(v).
$$
:::

:::theorem{#rank-nullity title="Định lý hạng – số chiều hạt nhân"}
Nếu $V$ hữu hạn chiều và $T:V\to W$ tuyến tính, thì

$$
\dim V=\dim\ker T+\dim\operatorname{im}T.
$$
:::

:::proof
Chọn cơ sở $u_1,\ldots,u_k$ của $\ker T$ và mở rộng thành cơ sở $u_1,\ldots,u_n$ của $V$. Khi đó $T(u_{k+1}),\ldots,T(u_n)$ sinh ảnh của $T$ và độc lập tuyến tính: một tổ hợp bằng không kéo theo tổ hợp tương ứng của các $u_j$ nằm trong hạt nhân, nên mọi hệ số phải bằng không.

Do đó $\dim\operatorname{im}T=n-k$.
:::

:::intuition[Nhìn từ hình học]
Phép chiếu từ mặt phẳng lên một đường thẳng giữ lại một chiều và làm mất một chiều. Hạt nhân ghi lại phần bị mất.
:::

:::example{title="Phép chiếu lên trục x"}
$T(x,y)=(x,0)$. Hạt nhân là trục $y$, ảnh là trục $x$. Công thức ở [định lý trên](#rank-nullity) trở thành $2=1+1$.
:::

:::exercise
Tính hạng và chiều hạt nhân của ánh xạ $T(x,y)=(x+y,x+y)$.
:::

:::solution
Ảnh là đường thẳng sinh bởi $(1,1)$ và hạt nhân là đường thẳng sinh bởi $(1,-1)$. Cả hai đều có chiều $1$.
:::

:::remark{lang="en" title="English label test"}
A zero map has rank zero.
:::


:::lemma{title="Ảnh của ánh xạ không"}
Nếu $T(v)=0$ với mọi $v\in V$, thì $\operatorname{im}T=\{0\}$.
:::

:::proposition
Nếu $T$ là đơn ánh thì $\ker T=\{0\}$.
:::

:::experiment{title="Quan sát định thức"}
Với $A=\begin{pmatrix}1&0.5\\0&t\end{pmatrix}$, hãy tưởng tượng diện tích khi $t$ tiến về 0. Mô hình tương tác sẽ được nhúng ở giai đoạn sau.
:::
